import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-idempotency-key',
};

const MAGIC_ERASER_CREDIT_COST = 5;

// Extract client IP from request headers
function getClientIp(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
         req.headers.get('x-real-ip') || 
         'unknown';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Get idempotency key from header or generate one
  const idempotencyKey = req.headers.get('x-idempotency-key') || crypto.randomUUID();
  const clientIp = getClientIp(req);
  let reservationId: string | null = null;

  try {
    // Authentication check
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);

    if (claimsError || !claimsData?.claims) {
      console.error("Auth error:", claimsError);
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub;
    console.log("Authenticated user:", userId);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const body = await req.json();
    const { imageBase64, maskBase64 } = body;

    if (!imageBase64 || !maskBase64) {
      return new Response(
        JSON.stringify({ error: 'Image and mask are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ATOMIC CREDIT RESERVATION with rate limiting, concurrency check, and idempotency
    console.log(`[CostProtection] Reserving ${MAGIC_ERASER_CREDIT_COST} credits for magic-eraser, idempotency: ${idempotencyKey}`);
    
    const { data: reserveResult, error: reserveError } = await supabase.rpc('reserve_credits', {
      p_idempotency_key: idempotencyKey,
      p_operation_type: 'image',
      p_provider: 'lovable',
      p_credits: MAGIC_ERASER_CREDIT_COST,
      p_project_id: null,
      p_client_ip: clientIp,
    });

    if (reserveError) {
      console.error('[CostProtection] Reserve error:', reserveError);
      return new Response(
        JSON.stringify({ error: 'Failed to process request. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const reserveData = reserveResult as Array<{ success: boolean; reservation_id: string | null; message: string; balance_after: number }>;
    
    if (!reserveData || reserveData.length === 0 || !reserveData[0].success) {
      const message = reserveData?.[0]?.message || 'Failed to reserve credits';
      console.log('[CostProtection] Reservation denied:', message);
      
      const isRateLimit = message.includes('Rate limit') || message.includes('concurrent');
      const isInsufficientCredits = message.includes('Insufficient');
      const isDisabled = message.includes('disabled');
      
      return new Response(
        JSON.stringify({ error: message }),
        { 
          status: isRateLimit ? 429 : (isInsufficientCredits ? 402 : (isDisabled ? 503 : 400)), 
          headers: { 
            ...corsHeaders, 
            'Content-Type': 'application/json',
            ...(isRateLimit && { 'Retry-After': '60' })
          } 
        }
      );
    }

    reservationId = reserveData[0].reservation_id;
    console.log(`[CostProtection] Credits reserved successfully, reservation: ${reservationId}`);

    console.log('Magic eraser started - using AI inpainting');

    let response: Response;
    try {
      // Use the Gemini image model for inpainting
      response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-image-preview",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Remove the objects marked in the mask (white areas in the second image). Fill in the removed areas naturally with the surrounding background. Keep the rest of the image exactly the same. Only output the edited image."
                },
                {
                  type: "image_url",
                  image_url: {
                    url: imageBase64
                  }
                },
                {
                  type: "image_url",
                  image_url: {
                    url: maskBase64
                  }
                }
              ]
            }
          ],
          modalities: ["image", "text"]
        }),
      });
    } catch (apiError) {
      // API call failed - refund credits
      console.error('[MagicEraser] API call failed:', apiError);
      
      if (reservationId) {
        console.log(`[CostProtection] Refunding credits for failed reservation: ${reservationId}`);
        await supabase.rpc('fail_reservation', {
          p_reservation_id: reservationId,
          p_error_message: apiError instanceof Error ? apiError.message : 'API call failed',
        });
      }
      
      throw apiError;
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      // Refund credits on API error
      if (reservationId) {
        console.log(`[CostProtection] Refunding credits for API error: ${reservationId}`);
        await supabase.rpc('fail_reservation', {
          p_reservation_id: reservationId,
          p_error_message: `API error: ${response.status}`,
        });
      }
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '60' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Credits exhausted. Please add more credits.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Failed to process image' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log('AI Gateway response received');

    // Extract the generated image
    const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    const textContent = data.choices?.[0]?.message?.content;

    if (!imageUrl) {
      console.error('No image in response:', JSON.stringify(data));
      
      // Refund credits if no image generated
      if (reservationId) {
        console.log(`[CostProtection] Refunding credits - no image generated: ${reservationId}`);
        await supabase.rpc('fail_reservation', {
          p_reservation_id: reservationId,
          p_error_message: 'No image generated',
        });
      }
      
      return new Response(
        JSON.stringify({ error: 'No image generated', details: textContent }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Complete the reservation
    console.log(`[CostProtection] Completing reservation: ${reservationId}`);
    const { error: completeError } = await supabase.rpc('complete_reservation', {
      p_reservation_id: reservationId,
    });

    if (completeError) {
      console.error('[CostProtection] Failed to complete reservation:', completeError);
    }

    return new Response(
      JSON.stringify({ 
        imageUrl,
        reservationId,
        message: textContent || 'Object removed successfully'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in magic-eraser:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
