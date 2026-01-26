import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-idempotency-key",
};

// Script generation is free but still rate-limited to prevent abuse
const SCRIPT_CREDIT_COST = 0;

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

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const body = await req.json();
    const topic = typeof body.topic === "string" ? body.topic.slice(0, 500) : "";
    const tone = typeof body.tone === "string" ? body.tone.slice(0, 50) : "professional";
    const duration = typeof body.duration === "number" && body.duration >= 15 && body.duration <= 120 
      ? body.duration 
      : 30;
    const language = typeof body.language === "string" ? body.language.slice(0, 10) : "en";

    if (!topic || topic.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Topic is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Rate limiting check (no credits deducted for scripts, but still rate-limited)
    console.log(`[CostProtection] Checking rate limit for script generation, idempotency: ${idempotencyKey}`);
    
    const { data: rateData, error: rateError } = await supabase.rpc('check_rate_limit', {
      p_user_id: userId,
      p_client_ip: clientIp,
      p_operation_type: 'script',
    });

    if (rateError) {
      console.error('[CostProtection] Rate limit check error:', rateError);
      // Continue anyway - don't block on rate limit errors
    } else {
      const rateResult = rateData as Array<{ allowed: boolean; remaining: number; retry_after: number }>;
      if (rateResult && rateResult.length > 0 && !rateResult[0].allowed) {
        console.log('[CostProtection] Rate limit exceeded for script generation');
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please wait before trying again.' }),
          { 
            status: 429, 
            headers: { 
              ...corsHeaders, 
              "Content-Type": "application/json",
              'Retry-After': String(rateResult[0].retry_after || 60)
            } 
          }
        );
      }
    }

    // Check kill switch
    const { data: enabledData } = await supabase.rpc('is_generation_enabled', {
      p_operation_type: 'script',
    });

    if (enabledData === false) {
      return new Response(
        JSON.stringify({ error: 'Script generation is temporarily disabled' }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Generating script for topic");

    // Calculate approximate word count based on duration (average speaking rate: ~150 words/min)
    const wordCount = Math.round((duration / 60) * 150);

    const systemPrompt = `You are a professional copywriter creating scripts for short social media videos. 
Create engaging, dynamic scripts that:
- Capture attention from the first sentence (hook)
- Are concise and substantive
- Have a natural, conversational tone
- Are designed to be read by a narrator
- Do NOT contain emojis or special characters
- Do NOT contain stage directions in brackets

Language: ${language === "pl" ? "Polish" : "English"}
Tone: ${tone}
Target length: approximately ${wordCount} words (${duration} seconds)`;

    const userPrompt = `Write a script for a short video on the topic: "${topic}"

Remember:
1. Start with a strong hook
2. Provide valuable content
3. End with a call to action or summary
4. Use ${wordCount} words (approximately ${duration} seconds of speaking)`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      console.error("Lovable AI error:", response.status);
      return new Response(
        JSON.stringify({ error: "Failed to generate script" }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const script = data.choices?.[0]?.message?.content || "";

    if (!script) {
      return new Response(
        JSON.stringify({ error: "Empty script generated" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Count actual words
    const actualWordCount = script.split(/\s+/).filter((w: string) => w.length > 0).length;
    const estimatedDuration = Math.round((actualWordCount / 150) * 60);

    console.log(`Script generated: ${actualWordCount} words, ~${estimatedDuration}s`);

    return new Response(
      JSON.stringify({ 
        script,
        wordCount: actualWordCount,
        estimatedDuration,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Script generation error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
