import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type VideoProvider = 'runway' | 'luma' | 'kling';

interface GenerateVideoRequest {
  prompt: string;
  styleModifier?: string;
  sourceImageUrl?: string;
  duration?: number;
  provider?: VideoProvider;
}

// Runway ML - Gen3a Turbo
async function generateWithRunway(prompt: string, sourceImageUrl: string, duration: number): Promise<{ taskId: string; status: string }> {
  const RUNWAY_API_KEY = Deno.env.get('RUNWAY_API_KEY');
  if (!RUNWAY_API_KEY) {
    throw new Error('RUNWAY_API_KEY is not configured');
  }

  const runwayPayload = {
    model: "gen3a_turbo",
    promptText: prompt,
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
    throw new Error(`Runway API error: ${errorText}`);
  }

  const data = await response.json();
  return { taskId: data.id, status: data.status };
}

// Luma AI - Dream Machine (supports text-to-video and image-to-video)
async function generateWithLuma(prompt: string, sourceImageUrl?: string): Promise<{ taskId: string; status: string }> {
  const LUMA_API_KEY = Deno.env.get('LUMA_API_KEY');
  if (!LUMA_API_KEY) {
    throw new Error('LUMA_API_KEY is not configured');
  }

  const lumaPayload: Record<string, unknown> = {
    prompt: prompt,
    model: "luma-ray-2",
    aspect_ratio: "16:9",
    loop: false
  };

  // Only add keyframes if source image is provided
  if (sourceImageUrl) {
    lumaPayload.keyframes = {
      frame0: {
        type: "image",
        url: sourceImageUrl
      }
    };
  }

  const response = await fetch("https://api.lumalabs.ai/dream-machine/v1/generations", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${LUMA_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(lumaPayload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Luma API error:', response.status, errorText);
    throw new Error(`Luma API error: ${errorText}`);
  }

  const data = await response.json();
  return { taskId: data.id, status: data.state };
}

// Kling AI
async function generateWithKling(prompt: string, sourceImageUrl: string, duration: number): Promise<{ taskId: string; status: string }> {
  const KLING_API_KEY = Deno.env.get('KLING_API_KEY');
  if (!KLING_API_KEY) {
    throw new Error('KLING_API_KEY is not configured');
  }

  const klingPayload = {
    prompt: prompt,
    image_url: sourceImageUrl,
    duration: duration <= 5 ? "5" : "10",
    aspect_ratio: "16:9",
    mode: "std"
  };

  const response = await fetch("https://api.klingai.com/v1/videos/image2video", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${KLING_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(klingPayload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Kling API error:', response.status, errorText);
    throw new Error(`Kling API error: ${errorText}`);
  }

  const data = await response.json();
  return { taskId: data.data?.task_id || data.task_id, status: 'processing' };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: GenerateVideoRequest = await req.json();
    const prompt = typeof body.prompt === 'string' ? body.prompt.slice(0, 1000) : '';
    const styleModifier = typeof body.styleModifier === 'string' ? body.styleModifier.slice(0, 500) : '';
    const sourceImageUrl = typeof body.sourceImageUrl === 'string' ? body.sourceImageUrl : '';
    const duration = typeof body.duration === 'number' && body.duration >= 5 && body.duration <= 10 ? body.duration : 5;
    const provider: VideoProvider = body.provider || 'runway';

    if (!prompt || prompt.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Prompt is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Runway and Kling require source image, Luma supports text-to-video
    const hasValidSourceImage = sourceImageUrl && sourceImageUrl.startsWith('http');
    
    if (!hasValidSourceImage && (provider === 'runway' || provider === 'kling')) {
      return new Response(
        JSON.stringify({ error: 'Source image is required for Runway and Kling. Use Luma for text-to-video.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Combine prompt with style modifier
    const fullPrompt = styleModifier 
      ? `${prompt}, ${styleModifier}`
      : prompt;

    console.log(`Video generation started with provider: ${provider}, duration: ${duration}`);

    let result: { taskId: string; status: string };

    switch (provider) {
      case 'luma':
        result = await generateWithLuma(fullPrompt, sourceImageUrl || undefined);
        break;
      case 'kling':
        result = await generateWithKling(fullPrompt, sourceImageUrl!, duration);
        break;
      case 'runway':
      default:
        result = await generateWithRunway(fullPrompt, sourceImageUrl!, duration);
        break;
    }

    console.log(`${provider} task created:`, result);

    return new Response(
      JSON.stringify({ 
        taskId: result.taskId,
        status: result.status,
        provider: provider,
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
