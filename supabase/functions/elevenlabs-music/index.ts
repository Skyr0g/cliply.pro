import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-idempotency-key",
};

const MUSIC_CREDIT_COST = 5;

function getClientIp(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
         req.headers.get('x-real-ip') || 
         'unknown';
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const idempotencyKey = req.headers.get('x-idempotency-key') || crypto.randomUUID();
  const clientIp = getClientIp(req);
  let reservationId: string | null = null;

  try {
    // Authentication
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

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = user.id;
    console.log("Authenticated user:", userId);

    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY_1") || Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) {
      throw new Error("ELEVENLABS_API_KEY is not configured");
    }

    const body = await req.json();
    const prompt = typeof body.prompt === "string" ? body.prompt.slice(0, 2000) : "";
    const duration = typeof body.duration === "number" ? Math.min(Math.max(body.duration, 5), 120) : 30;

    if (!prompt || prompt.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Music prompt is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Reserve credits
    console.log(`[CostProtection] Reserving ${MUSIC_CREDIT_COST} credits for music, idempotency: ${idempotencyKey}`);
    
    const { data: reserveResult, error: reserveError } = await supabase.rpc('reserve_credits', {
      p_idempotency_key: idempotencyKey,
      p_operation_type: 'music',
      p_provider: 'elevenlabs',
      p_credits: MUSIC_CREDIT_COST,
      p_client_ip: clientIp,
    });

    if (reserveError) {
      console.error('[CostProtection] Reserve error:', reserveError);
      return new Response(
        JSON.stringify({ error: 'Failed to process request. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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
            "Content-Type": "application/json",
            ...(isRateLimit && { 'Retry-After': '60' })
          } 
        }
      );
    }

    reservationId = reserveData[0].reservation_id;
    console.log(`[CostProtection] Credits reserved, reservation: ${reservationId}`);

    // Call ElevenLabs Music API
    console.log(`Generating music: "${prompt.slice(0, 50)}...", duration: ${duration}s`);

    let response: Response;
    try {
      response = await fetch(
        "https://api.elevenlabs.io/v1/music",
        {
          method: "POST",
          headers: {
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prompt,
            duration_seconds: duration,
          }),
        }
      );
    } catch (apiError) {
      console.error('[Music] API call failed:', apiError);
      if (reservationId) {
        await supabase.rpc('fail_reservation', {
          p_reservation_id: reservationId,
          p_error_message: apiError instanceof Error ? apiError.message : 'API call failed',
        });
      }
      throw apiError;
    }

    console.log("ElevenLabs Music response status:", response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("ElevenLabs Music API error:", response.status, errorData);
      
      if (reservationId) {
        await supabase.rpc('fail_reservation', {
          p_reservation_id: reservationId,
          p_error_message: `ElevenLabs Music API error: ${response.status}`,
        });
      }
      
      return new Response(
        JSON.stringify({ error: errorData.detail?.message || "Failed to generate music" }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Complete reservation
    console.log(`[CostProtection] Completing reservation: ${reservationId}`);
    const { error: completeError } = await supabase.rpc('complete_reservation', {
      p_reservation_id: reservationId,
    });
    if (completeError) {
      console.error('[CostProtection] Failed to complete reservation:', completeError);
    }

    // Return audio binary
    const audioBuffer = await response.arrayBuffer();
    
    return new Response(audioBuffer, {
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/mpeg",
      },
    });
  } catch (error: unknown) {
    console.error("Music generation error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
