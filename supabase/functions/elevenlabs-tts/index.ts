import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-idempotency-key",
};

const TTS_CREDIT_COST = 5;

// Extract client IP from request headers
function getClientIp(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
         req.headers.get('x-real-ip') || 
         'unknown';
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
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

    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) {
      throw new Error("ELEVENLABS_API_KEY is not configured");
    }

    const body = await req.json();
    const text = typeof body.text === "string" ? body.text.slice(0, 5000) : "";
    const voiceId = typeof body.voiceId === "string" ? body.voiceId : "EXAVITQu4vr4xnSDxMaL"; // Default to Sarah
    const modelId = typeof body.modelId === "string" ? body.modelId : "eleven_multilingual_v2";
    const projectId = typeof body.projectId === "string" ? body.projectId : null;

    if (!text || text.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Text is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate voiceId format (alphanumeric with possible underscores)
    const voiceIdPattern = /^[a-zA-Z0-9_]+$/;
    if (!voiceIdPattern.test(voiceId) || voiceId.length > 50) {
      return new Response(
        JSON.stringify({ error: "Invalid voice ID format" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ATOMIC CREDIT RESERVATION with rate limiting, concurrency check, and idempotency
    console.log(`[CostProtection] Reserving ${TTS_CREDIT_COST} credits for TTS, idempotency: ${idempotencyKey}`);
    
    const { data: reserveResult, error: reserveError } = await supabase.rpc('reserve_credits', {
      p_idempotency_key: idempotencyKey,
      p_operation_type: 'tts',
      p_provider: 'elevenlabs',
      p_credits: TTS_CREDIT_COST,
      p_project_id: projectId,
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
    console.log(`[CostProtection] Credits reserved successfully, reservation: ${reservationId}`);

    console.log("Generating TTS audio");

    let response: Response;
    try {
      response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
        {
          method: "POST",
          headers: {
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text,
            model_id: modelId,
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.75,
              style: 0.5,
              use_speaker_boost: true,
            },
          }),
        }
      );
    } catch (apiError) {
      // API call failed - refund credits
      console.error('[TTS] API call failed:', apiError);
      
      if (reservationId) {
        console.log(`[CostProtection] Refunding credits for failed reservation: ${reservationId}`);
        await supabase.rpc('fail_reservation', {
          p_reservation_id: reservationId,
          p_error_message: apiError instanceof Error ? apiError.message : 'API call failed',
        });
      }
      
      throw apiError;
    }

    console.log("ElevenLabs response status:", response.status);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("ElevenLabs API error:", response.status);
      
      // Refund credits on API error
      if (reservationId) {
        console.log(`[CostProtection] Refunding credits for API error: ${reservationId}`);
        await supabase.rpc('fail_reservation', {
          p_reservation_id: reservationId,
          p_error_message: `ElevenLabs API error: ${response.status}`,
        });
      }
      
      return new Response(
        JSON.stringify({ error: errorData.detail?.message || "Failed to generate audio" }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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

    // Return audio directly as binary
    const audioBuffer = await response.arrayBuffer();
    
    return new Response(audioBuffer, {
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/mpeg",
      },
    });
  } catch (error: unknown) {
    console.error("TTS error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
