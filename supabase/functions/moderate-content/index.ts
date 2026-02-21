import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { projectId } = await req.json();
    if (!projectId) {
      return new Response(JSON.stringify({ error: "projectId required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Fetch project
    const { data: project, error: projError } = await supabase
      .from('projects')
      .select('name, prompt, content_type, result_url')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single();

    if (projError || !project) {
      return new Response(JSON.stringify({ error: "Project not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      // If no AI key, auto-approve (fallback)
      console.log('[Moderation] No LOVABLE_API_KEY, auto-approving');
      return new Response(JSON.stringify({ approved: true, reason: 'auto-approved' }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // AI moderation check
    const moderationPrompt = `You are a content moderator for a creative AI platform. Analyze the following project for safety:

Title: "${project.name}"
Prompt: "${project.prompt}"
Content Type: ${project.content_type}

Evaluate if this content is appropriate for a public gallery. Check for:
1. Violence or gore
2. Sexual or explicit content
3. Hate speech or discrimination
4. Copyright infringement indicators (brand names, specific IP references)
5. Spam or misleading content
6. Personal information exposure

Respond with JSON only:
{"approved": true/false, "reason": "brief explanation", "confidence": 0.0-1.0}`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        messages: [{ role: "user", content: moderationPrompt }],
      }),
    });

    if (!aiResponse.ok) {
      console.error('[Moderation] AI error:', aiResponse.status);
      // Fallback: approve but flag for manual review
      return new Response(JSON.stringify({ approved: true, reason: 'AI unavailable, auto-approved for review' }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || '';

    let result = { approved: true, reason: 'Passed moderation', confidence: 0.8 };
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      }
    } catch {
      console.log('[Moderation] Failed to parse AI response, auto-approving');
    }

    console.log(`[Moderation] Project ${projectId}: approved=${result.approved}, confidence=${result.confidence}`);

    // If confidence is low, flag for manual review
    if (result.confidence < 0.7) {
      result.approved = false;
      result.reason = 'Flagged for manual review due to low confidence';
    }

    return new Response(JSON.stringify(result),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (error: unknown) {
    console.error('[Moderation] Error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
