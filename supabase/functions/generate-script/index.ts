import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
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
    const language = typeof body.language === "string" ? body.language.slice(0, 10) : "pl";

    if (!topic || topic.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Topic is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Generating script for topic");

    // Calculate approximate word count based on duration (average speaking rate: ~150 words/min)
    const wordCount = Math.round((duration / 60) * 150);

    const systemPrompt = `Jesteś profesjonalnym copywriterem tworzącym skrypty do krótkich filmów wideo dla mediów społecznościowych. 
Twórz angażujące, dynamiczne skrypty, które:
- Przyciągają uwagę od pierwszego zdania (hook)
- Są zwięzłe i treściwe
- Mają naturalny, konwersacyjny ton
- Są dostosowane do czytania przez lektora
- NIE zawierają emotikonów ani znaków specjalnych
- NIE zawierają wskazówek scenicznych w nawiasach

Język: ${language === "pl" ? "Polski" : "English"}
Ton: ${tone}
Docelowa długość: około ${wordCount} słów (${duration} sekund)`;

    const userPrompt = `Napisz skrypt do krótkiego wideo na temat: "${topic}"

Pamiętaj:
1. Zacznij od mocnego hooka
2. Podaj wartościową treść
3. Zakończ wezwaniem do działania lub podsumowaniem
4. Użyj ${wordCount} słów (około ${duration} sekund mówienia)`;

    const response = await fetch("https://api.lovable.dev/v1/chat/completions", {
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
        max_tokens: 1000,
        temperature: 0.7,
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
