import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RUNWAY_API_KEY = Deno.env.get('RUNWAY_API_KEY');
    if (!RUNWAY_API_KEY) {
      throw new Error('RUNWAY_API_KEY is not configured');
    }

    const { prompt, styleModifier, sourceImageUrl, duration = 5 } = await req.json();

    if (!prompt) {
      return new Response(
        JSON.stringify({ error: 'Prompt is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!sourceImageUrl) {
      return new Response(
        JSON.stringify({ error: 'Source image is required for video generation' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Combine prompt with style modifier
    const fullPrompt = styleModifier 
      ? `${prompt}, ${styleModifier}`
      : prompt;

    console.log('Generating video with prompt:', fullPrompt);
    console.log('Source image URL:', sourceImageUrl);
    console.log('Duration:', duration);

    // Runway API Gen-3 Alpha Turbo - image_to_video endpoint
    // ratio must be 1280:768 (landscape) or 768:1280 (portrait)
    const runwayPayload = {
      model: "gen3a_turbo",
      promptText: fullPrompt,
      promptImage: sourceImageUrl,
      duration: duration,
      ratio: "1280:768",
      watermark: false
    };

    const response = await fetch("https://api.dev.runwayml.com/v1/image_to_video", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RUNWAY_API_KEY}`,
        "Content-Type": "application/json",
        "X-Runway-Version": "2024-11-06"
      },
      body: JSON.stringify(runwayPayload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Runway API error:', response.status, errorText);
      
      return new Response(
        JSON.stringify({ error: 'Failed to start video generation', details: errorText }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log('Runway task created:', data);

    return new Response(
      JSON.stringify({ 
        taskId: data.id,
        status: data.status,
        message: 'Video generation started'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in generate-video:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
