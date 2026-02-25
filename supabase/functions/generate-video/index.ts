import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-idempotency-key',
};

type VideoProvider = 'runway' | 'luma' | 'kling' | 'seedance' | 'sora2' | 'higgsfield' | 'nanobanana';

interface GenerateVideoRequest {
  prompt: string;
  styleModifier?: string;
  sourceImageUrl?: string;
  sourceImageUrls?: string[];
  duration?: number;
  provider?: VideoProvider;
  projectId?: string;
}

// Credit costs per provider
const CREDIT_COSTS: Record<VideoProvider, number> = {
  runway: 10,
  luma: 15,
  kling: 20,
  seedance: 12,
  sora2: 20,
  higgsfield: 12,
  nanobanana: 10,
};

// Retry configuration
const MAX_RETRIES = 3;
const INITIAL_DELAY_MS = 1000;

// Helper function for exponential backoff retry
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  providerName: string,
  maxRetries = MAX_RETRIES
): Promise<Response> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      console.log(`[${providerName}] Attempt ${attempt + 1}/${maxRetries}`);
      
      const response = await fetch(url, options);
      
      // Don't retry on client errors (4xx) except rate limits (429)
      if (response.status >= 400 && response.status < 500 && response.status !== 429) {
        return response;
      }
      
      // Retry on server errors (5xx) or rate limits (429)
      if (response.status >= 500 || response.status === 429) {
        const errorText = await response.text();
        console.warn(`[${providerName}] Server error ${response.status}, will retry: ${errorText}`);
        lastError = new Error(`${providerName} API error (${response.status}): ${errorText}`);
        
        if (attempt < maxRetries - 1) {
          const delay = INITIAL_DELAY_MS * Math.pow(2, attempt);
          console.log(`[${providerName}] Waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        throw lastError;
      }
      
      return response;
    } catch (error) {
      // Network errors - retry with backoff
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.warn(`[${providerName}] Network error on attempt ${attempt + 1}:`, error.message);
        lastError = error;
        
        if (attempt < maxRetries - 1) {
          const delay = INITIAL_DELAY_MS * Math.pow(2, attempt);
          console.log(`[${providerName}] Waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      }
      
      throw error;
    }
  }
  
  throw lastError || new Error(`${providerName} API failed after ${maxRetries} retries`);
}

// Runway ML - Gen3a Turbo
async function generateWithRunway(prompt: string, sourceImageUrl: string, duration: number): Promise<{ taskId: string; status: string }> {
  const RUNWAY_API_KEY = Deno.env.get('RUNWAY_API_KEY');
  if (!RUNWAY_API_KEY) {
    throw new Error('RUNWAY_API_KEY is not configured');
  }

  // Runway supports 5s or 10s only
  const runwayDuration = duration <= 5 ? 5 : 10;

  const runwayPayload = {
    model: "gen3a_turbo",
    promptText: prompt,
    promptImage: sourceImageUrl,
    duration: runwayDuration,
    ratio: "1280:768",  // Valid Runway ratio (16:9)
    watermark: false,
  };

  console.log("[Runway] Sending payload:", JSON.stringify(runwayPayload));

  const response = await fetchWithRetry(
    "https://api.dev.runwayml.com/v1/image_to_video",
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RUNWAY_API_KEY}`,
        "Content-Type": "application/json",
        "X-Runway-Version": "2024-11-06"
      },
      body: JSON.stringify(runwayPayload),
    },
    "Runway"
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Runway API error:', response.status, errorText);
    throw new Error(`Runway API error: ${errorText}`);
  }

  const data = await response.json();
  console.log("[Runway] Response:", JSON.stringify(data));
  return { taskId: data.id, status: data.status };
}

// Luma AI - Dream Machine (supports text-to-video and image-to-video)
async function generateWithLuma(prompt: string, sourceImageUrl?: string, duration?: number): Promise<{ taskId: string; status: string }> {
  const LUMA_API_KEY = Deno.env.get('LUMA_API_KEY');
  if (!LUMA_API_KEY) {
    throw new Error('LUMA_API_KEY is not configured');
  }

  // Luma ray-2 supports "5s" or "9s" duration
  const lumaDuration = duration && duration >= 9 ? "9s" : "5s";

  const lumaPayload: Record<string, unknown> = {
    prompt: prompt,
    model: "ray-2",
    aspect_ratio: "16:9",
    duration: lumaDuration,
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

  console.log("[Luma] Sending payload:", JSON.stringify(lumaPayload));

  const response = await fetchWithRetry(
    "https://api.lumalabs.ai/dream-machine/v1/generations",
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LUMA_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(lumaPayload),
    },
    "Luma"
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Luma API error:', response.status, errorText);
    throw new Error(`Luma API error: ${errorText}`);
  }

  const data = await response.json();
  console.log("[Luma] Response:", JSON.stringify(data));
  return { taskId: data.id, status: data.state };
}

// Kling AI - v2 Master (upgraded from v1 for better motion quality)
async function generateWithKling(prompt: string, sourceImageUrl: string, duration: number): Promise<{ taskId: string; status: string }> {
  const KLING_API_KEY = Deno.env.get('KLING_API_KEY');
  if (!KLING_API_KEY) {
    throw new Error('KLING_API_KEY is not configured');
  }

  // Kling supports 5s or 10s only
  const klingDuration = duration <= 5 ? "5" : "10";

  const klingPayload: Record<string, unknown> = {
    model_name: "kling-v2-master",
    prompt: prompt,
    image: sourceImageUrl,
    duration: klingDuration,
    mode: "std",
  };

  console.log("[Kling v2-master] Sending payload:", JSON.stringify(klingPayload));

  const response = await fetchWithRetry(
    "https://api.klingai.com/v1/videos/image2video",
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${KLING_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(klingPayload),
    },
    "Kling"
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Kling API error:', response.status, errorText);
    throw new Error(`Kling API error: ${errorText}`);
  }

  const data = await response.json();
  console.log("[Kling v2-master] Response:", JSON.stringify(data));
  return { taskId: data.data?.task_id || data.task_id, status: 'processing' };
}

// Generic VideoGenAPI function - supports multiple models
async function generateWithVideoGenAPI(
  model: string,
  label: string,
  prompt: string,
  sourceImageUrl?: string,
  duration?: number
): Promise<{ taskId: string; status: string }> {
  const API_KEY = Deno.env.get('SEEDANCE_API_KEY');
  if (!API_KEY) {
    throw new Error('SEEDANCE_API_KEY is not configured (used for VideoGenAPI)');
  }

  const payload: Record<string, unknown> = {
    model,
    prompt,
    duration: Math.max(5, Math.min(10, duration || 5)),
    resolution: "720p",
    aspect_ratio: "16:9",
  };

  if (sourceImageUrl && sourceImageUrl.startsWith('http')) {
    payload.image_url = sourceImageUrl;
  }

  console.log(`[${label}/VideoGenAPI] Sending payload:`, JSON.stringify(payload));

  const response = await fetchWithRetry(
    'https://videogenapi.com/api/v1/generate',
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
    label
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`${label} API error:`, response.status, errorText);
    throw new Error(`${label} API error: ${errorText}`);
  }

  const data = await response.json();
  console.log(`[${label}/VideoGenAPI] Response:`, JSON.stringify(data));
  return { taskId: data.generation_id, status: data.status || 'pending' };
}

// Convenience wrappers
async function generateWithSeedance(prompt: string, sourceImageUrl?: string, duration?: number) {
  return generateWithVideoGenAPI('seedance-2', 'Seedance', prompt, sourceImageUrl, duration);
}

async function generateWithSora2(prompt: string, sourceImageUrl?: string, duration?: number) {
  return generateWithVideoGenAPI('sora-2', 'Sora2', prompt, sourceImageUrl, duration);
}

async function generateWithHiggsfield(prompt: string, sourceImageUrl?: string, duration?: number) {
  return generateWithVideoGenAPI('higgsfield', 'Higgsfield', prompt, sourceImageUrl, duration);
}

async function generateWithNanoBanana(prompt: string, sourceImageUrl?: string, duration?: number) {
  return generateWithVideoGenAPI('nano-banana', 'NanoBanana', prompt, sourceImageUrl, duration);
}

// Fallback chain: defines which providers to try next on failure
function getFallbackProviders(primary: VideoProvider, hasSourceImage: boolean): VideoProvider[] {
  const fallbacks: Record<VideoProvider, VideoProvider[]> = {
    runway: ['luma', 'seedance', 'kling'],
    luma: ['seedance', 'runway', 'kling'],
    kling: ['seedance', 'luma', 'runway'],
    seedance: ['luma', 'sora2', 'runway'],
    sora2: ['seedance', 'luma', 'higgsfield'],
    higgsfield: ['seedance', 'sora2', 'luma'],
    nanobanana: ['seedance', 'luma', 'sora2'],
  };

  return fallbacks[primary].filter(p => {
    // Runway and Kling require source image
    if ((p === 'runway' || p === 'kling') && !hasSourceImage) return false;
    return true;
  });
}

// Check if error is a provider-side error that warrants fallback
function isProviderError(error: Error): boolean {
  const msg = error.message.toLowerCase();
  return msg.includes('api error') || 
         msg.includes('500') || 
         msg.includes('429') || 
         msg.includes('503') || 
         msg.includes('insufficient') ||
         msg.includes('credit') ||
         msg.includes('quota') ||
         msg.includes('limit') ||
         msg.includes('retries') ||
         msg.includes('network') ||
         msg.includes('fetch') ||
         msg.includes('unavailable') ||
         msg.includes('not configured');
}

async function generateWithProvider(
  provider: VideoProvider, 
  fullPrompt: string, 
  sourceImageUrl: string, 
  duration: number
): Promise<{ taskId: string; status: string }> {
  switch (provider) {
    case 'luma':
      return generateWithLuma(fullPrompt, sourceImageUrl || undefined, duration);
    case 'kling':
      return generateWithKling(fullPrompt, sourceImageUrl!, duration);
    case 'seedance':
      return generateWithSeedance(fullPrompt, sourceImageUrl || undefined, duration);
    case 'sora2':
      return generateWithSora2(fullPrompt, sourceImageUrl || undefined, duration);
    case 'higgsfield':
      return generateWithHiggsfield(fullPrompt, sourceImageUrl || undefined, duration);
    case 'nanobanana':
      return generateWithNanoBanana(fullPrompt, sourceImageUrl || undefined, duration);
    case 'runway':
    default:
      return generateWithRunway(fullPrompt, sourceImageUrl!, duration);
  }
}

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

    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      console.error("Auth error:", userError);
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = user.id;
    console.log("Authenticated user:", userId);

    const body: GenerateVideoRequest = await req.json();
    const prompt = typeof body.prompt === 'string' ? body.prompt.slice(0, 1000) : '';
    const styleModifier = typeof body.styleModifier === 'string' ? body.styleModifier.slice(0, 500) : '';
    let sourceImageUrl = typeof body.sourceImageUrl === 'string' ? body.sourceImageUrl : '';
    const sourceImageUrls: string[] = Array.isArray(body.sourceImageUrls) 
      ? body.sourceImageUrls.filter((u: unknown) => typeof u === 'string' && u.startsWith('http')).slice(0, 6)
      : [];
    const duration = typeof body.duration === 'number' && body.duration >= 5 && body.duration <= 180 ? body.duration : 5;
    const provider: VideoProvider = body.provider || 'runway';
    const projectId = typeof body.projectId === 'string' ? body.projectId : null;

    // If no primary source but we have multiple images, use the first one
    if (!sourceImageUrl && sourceImageUrls.length > 0) {
      sourceImageUrl = sourceImageUrls[0];
    }

    console.log(`[MultiImage] Primary: ${sourceImageUrl ? 'yes' : 'no'}, Additional: ${sourceImageUrls.length}`);

    if (!prompt || prompt.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Prompt is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Runway and Kling require source image; Luma and Seedance support text-to-video
    const hasValidSourceImage = sourceImageUrl && sourceImageUrl.startsWith('http');
    
    // Check if source file is a video/audio (not an image) - these can't be used as promptImage for Runway/Kling
    const videoAudioExtensions = ['.mp4', '.mov', '.webm', '.avi', '.mkv', '.mp3', '.wav', '.m4a', '.ogg', '.flac'];
    const sourceUrlLower = sourceImageUrl.toLowerCase().split('?')[0]; // strip query params
    const isVideoOrAudio = videoAudioExtensions.some(ext => sourceUrlLower.endsWith(ext));
    
    if (isVideoOrAudio && (provider === 'runway' || provider === 'kling')) {
      return new Response(
        JSON.stringify({ error: 'Runway and Kling only accept images as source. Use Luma or Seedance for audio/video source files, or upload an image instead.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!hasValidSourceImage && (provider === 'runway' || provider === 'kling')) {
      return new Response(
        JSON.stringify({ error: 'Source image is required for Runway and Kling. Use Luma or Seedance for text-to-video.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const creditCost = CREDIT_COSTS[provider];

    // ATOMIC CREDIT RESERVATION with rate limiting, concurrency check, and idempotency
    console.log(`[CostProtection] Reserving ${creditCost} credits for ${provider}, idempotency: ${idempotencyKey}`);
    
    const { data: reserveResult, error: reserveError } = await supabase.rpc('reserve_credits', {
      p_idempotency_key: idempotencyKey,
      p_operation_type: 'video',
      p_provider: provider,
      p_credits: creditCost,
      p_project_id: projectId,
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
      
      // Determine appropriate status code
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

    // If the image is from user-uploads bucket (now private), create a signed URL
    if (sourceImageUrl.includes('/user-uploads/')) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      
      const pathMatch = sourceImageUrl.match(/\/user-uploads\/(.+)$/);
      if (pathMatch) {
        const filePath = pathMatch[1];
        console.log(`[SignedURL] Creating signed URL for: ${filePath}`);
        
        const adminClient = createClient(supabaseUrl, serviceRoleKey);
        const { data: signedData, error: signedError } = await adminClient.storage
          .from('user-uploads')
          .createSignedUrl(filePath, 3600);
        
        if (signedError) {
          console.error('[SignedURL] Error creating signed URL:', signedError);
        } else if (signedData?.signedUrl) {
          console.log('[SignedURL] Created signed URL successfully');
          sourceImageUrl = signedData.signedUrl;
        }
      }
    }

    // Combine prompt with style modifier
    const fullPrompt = styleModifier 
      ? `${prompt}, ${styleModifier}`
      : prompt;

    console.log(`Video generation started with provider: ${provider}, duration: ${duration}`);

    let result: { taskId: string; status: string };

    let usedProvider: VideoProvider = provider;
    const hasSourceImage = !!(sourceImageUrl && sourceImageUrl.startsWith('http'));

    try {
      result = await generateWithProvider(provider, fullPrompt, sourceImageUrl, duration);
    } catch (primaryError: any) {
      console.error(`[${provider}] Primary provider failed:`, primaryError.message);

      // Try fallback providers if it's a provider-side error
      if (isProviderError(primaryError)) {
        const fallbacks = getFallbackProviders(provider, hasSourceImage);
        let fallbackSuccess = false;

        for (const fallbackProvider of fallbacks) {
          console.log(`[Fallback] Trying ${fallbackProvider} after ${provider} failed...`);
          try {
            result = await generateWithProvider(fallbackProvider, fullPrompt, sourceImageUrl, duration);
            usedProvider = fallbackProvider;
            fallbackSuccess = true;
            console.log(`[Fallback] ${fallbackProvider} succeeded`);
            break;
          } catch (fallbackError: any) {
            console.error(`[Fallback] ${fallbackProvider} also failed:`, fallbackError.message);
          }
        }

        if (!fallbackSuccess) {
          // All providers failed - refund credits
          if (reservationId) {
            console.log(`[CostProtection] Refunding credits - all providers failed: ${reservationId}`);
            await supabase.rpc('fail_reservation', {
              p_reservation_id: reservationId,
              p_error_message: `All providers failed. Primary: ${primaryError.message}`,
            });
          }
          throw new Error('Video service is temporarily unavailable. Please try again in a few moments.');
        }
      } else {
        // Non-provider error (e.g. bad request) - refund and throw
        if (reservationId) {
          console.log(`[CostProtection] Refunding credits for non-provider error: ${reservationId}`);
          await supabase.rpc('fail_reservation', {
            p_reservation_id: reservationId,
            p_error_message: primaryError.message,
          });
        }
        throw primaryError;
      }
    }

    // Complete the reservation with task ID
    console.log(`[CostProtection] Completing reservation: ${reservationId}, task: ${result.taskId}, provider: ${usedProvider}`);
    const { error: completeError } = await supabase.rpc('complete_reservation', {
      p_reservation_id: reservationId,
      p_task_id: result.taskId,
    });

    if (completeError) {
      console.error('[CostProtection] Failed to complete reservation:', completeError);
    }

    console.log(`${usedProvider} task created:`, result);

    return new Response(
      JSON.stringify({ 
        taskId: result.taskId,
        status: result.status,
        provider: usedProvider,
        requestedProvider: provider,
        reservationId: reservationId,
        sourceImageCount: sourceImageUrls.length,
        message: usedProvider !== provider 
          ? `Video generation started (fallback from ${provider} to ${usedProvider})`
          : 'Video generation started'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in generate-video:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    
    // Provide user-friendly error messages
    let userMessage = errorMessage;
    if (errorMessage.includes('fetch') || errorMessage.includes('network')) {
      userMessage = 'Network error. Please check your connection and try again.';
    } else if (errorMessage.includes('after') && errorMessage.includes('retries')) {
      userMessage = 'Video service is temporarily unavailable. Please try again in a few moments.';
    }
    
    return new Response(
      JSON.stringify({ error: userMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
