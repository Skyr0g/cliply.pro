import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type VideoProvider = 'runway' | 'luma' | 'kling' | 'seedance' | 'sora2' | 'higgsfield' | 'nanobanana';

interface CheckStatusRequest {
  taskId: string;
  provider?: VideoProvider;
}

// Retry configuration
const MAX_RETRIES = 3;
const INITIAL_DELAY_MS = 500;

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
      const response = await fetch(url, options);
      
      // Don't retry on client errors (4xx) except rate limits (429)
      if (response.status >= 400 && response.status < 500 && response.status !== 429) {
        return response;
      }
      
      // Retry on server errors (5xx) or rate limits (429)
      if (response.status >= 500 || response.status === 429) {
        const errorText = await response.text();
        console.warn(`[${providerName}] Server error ${response.status}, will retry: ${errorText}`);
        lastError = new Error(`${providerName} status check error (${response.status}): ${errorText}`);
        
        if (attempt < maxRetries - 1) {
          const delay = INITIAL_DELAY_MS * Math.pow(2, attempt);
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
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      }
      
      throw error;
    }
  }
  
  throw lastError || new Error(`${providerName} status check failed after ${maxRetries} retries`);
}

// Check Runway status
async function checkRunwayStatus(taskId: string): Promise<{ status: string; progress: number; videoUrl?: string; error?: string }> {
  const RUNWAY_API_KEY = Deno.env.get('RUNWAY_API_KEY');
  if (!RUNWAY_API_KEY) {
    throw new Error('RUNWAY_API_KEY is not configured');
  }

  const response = await fetchWithRetry(
    `https://api.dev.runwayml.com/v1/tasks/${encodeURIComponent(taskId)}`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${RUNWAY_API_KEY}`,
        "X-Runway-Version": "2024-11-06"
      },
    },
    "Runway"
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Runway status check error:', response.status, errorText);
    if (response.status === 404) {
      return { status: 'FAILED', progress: 0, error: 'Generation not found or expired' };
    }
    throw new Error(`Failed to check status: ${errorText}`);
  }

  const data = await response.json();
  console.log("[Runway] Full status response:", JSON.stringify(data));
  
  // Extract error message from various possible locations
  const errorMessage = data.failure || data.failureCode || data.error || 
    (data.status === 'FAILED' ? 'Video generation failed (no specific error)' : undefined);
  
  return {
    status: data.status,
    progress: data.progress || 0,
    videoUrl: data.output?.[0] || undefined,
    error: errorMessage
  };
}

// Check Luma status
async function checkLumaStatus(taskId: string): Promise<{ status: string; progress: number; videoUrl?: string; error?: string }> {
  const LUMA_API_KEY = Deno.env.get('LUMA_API_KEY');
  if (!LUMA_API_KEY) {
    throw new Error('LUMA_API_KEY is not configured');
  }

  const response = await fetchWithRetry(
    `https://api.lumalabs.ai/dream-machine/v1/generations/${encodeURIComponent(taskId)}`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${LUMA_API_KEY}`,
      },
    },
    "Luma"
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Luma status check error:', response.status, errorText);
    // 404 means generation expired or was never created - treat as failed
    if (response.status === 404) {
      return {
        status: 'FAILED',
        progress: 0,
        error: 'Generation not found or expired'
      };
    }
    throw new Error(`Failed to check status: ${errorText}`);
  }

  const data = await response.json();
  
  // Map Luma states to unified status
  const stateMap: Record<string, string> = {
    'queued': 'PENDING',
    'dreaming': 'RUNNING',
    'completed': 'SUCCEEDED',
    'failed': 'FAILED'
  };

  return {
    status: stateMap[data.state] || data.state,
    progress: data.state === 'completed' ? 100 : data.state === 'dreaming' ? 50 : 0,
    videoUrl: data.assets?.video || undefined,
    error: data.failure_reason || undefined
  };
}

// Check Kling status
async function checkKlingStatus(taskId: string): Promise<{ status: string; progress: number; videoUrl?: string; error?: string }> {
  const KLING_API_KEY = Deno.env.get('KLING_API_KEY');
  if (!KLING_API_KEY) {
    throw new Error('KLING_API_KEY is not configured');
  }

  const response = await fetchWithRetry(
    `https://api.klingai.com/v1/videos/image2video/${encodeURIComponent(taskId)}`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${KLING_API_KEY}`,
      },
    },
    "Kling"
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Kling status check error:', response.status, errorText);
    if (response.status === 404) {
      return { status: 'FAILED', progress: 0, error: 'Generation not found or expired' };
    }
    throw new Error(`Failed to check status: ${errorText}`);
  }

  const data = await response.json();
  const taskData = data.data || data;
  
  // Map Kling states to unified status
  const stateMap: Record<string, string> = {
    'submitted': 'PENDING',
    'processing': 'RUNNING',
    'succeed': 'SUCCEEDED',
    'failed': 'FAILED'
  };

  return {
    status: stateMap[taskData.task_status] || taskData.task_status,
    progress: taskData.task_status === 'succeed' ? 100 : taskData.task_status === 'processing' ? 50 : 0,
    videoUrl: taskData.task_result?.videos?.[0]?.url || undefined,
    error: taskData.task_status_msg || undefined
  };
}

// Generic VideoGenAPI status check - works for all VideoGenAPI-based providers
async function checkVideoGenAPIStatus(taskId: string, label: string): Promise<{ status: string; progress: number; videoUrl?: string; error?: string }> {
  const API_KEY = Deno.env.get('SEEDANCE_API_KEY');
  if (!API_KEY) {
    throw new Error('SEEDANCE_API_KEY is not configured (used for VideoGenAPI)');
  }

  const response = await fetchWithRetry(
    `https://videogenapi.com/api/v1/status/${encodeURIComponent(taskId)}`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
      },
    },
    label
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`${label} status check error:`, response.status, errorText);
    if (response.status === 404) {
      return { status: 'FAILED', progress: 0, error: 'Generation not found or expired' };
    }
    throw new Error(`Failed to check status: ${errorText}`);
  }

  const data = await response.json();
  console.log(`[${label}/VideoGenAPI] Status response:`, JSON.stringify(data));

  const stateMap: Record<string, string> = {
    'pending': 'PENDING',
    'in_queue': 'PENDING',
    'in_progress': 'RUNNING',
    'completed': 'SUCCEEDED',
    'failed': 'FAILED',
  };

  const state = data.status || 'unknown';

  return {
    status: stateMap[state] || state.toUpperCase(),
    progress: state === 'completed' ? 100 : state === 'in_progress' ? 50 : state === 'in_queue' ? 20 : state === 'pending' ? 10 : 0,
    videoUrl: data.video_url || undefined,
    error: data.error || undefined,
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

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

    const body: CheckStatusRequest = await req.json();
    const taskId = typeof body.taskId === 'string' ? body.taskId : '';
    const provider: VideoProvider = body.provider || 'runway';

    // Validate taskId format
    const idPattern = /^[a-zA-Z0-9-_]+$/;
    if (!taskId || !idPattern.test(taskId) || taskId.length > 100) {
      return new Response(
        JSON.stringify({ error: 'Valid Task ID is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Checking status for ${provider} task: ${taskId}`);

    let result: { status: string; progress: number; videoUrl?: string; error?: string };

    switch (provider) {
      case 'luma':
        result = await checkLumaStatus(taskId);
        break;
      case 'kling':
        result = await checkKlingStatus(taskId);
        break;
      case 'seedance':
        result = await checkVideoGenAPIStatus(taskId, 'Seedance');
        break;
      case 'sora2':
        result = await checkVideoGenAPIStatus(taskId, 'Sora2');
        break;
      case 'higgsfield':
        result = await checkVideoGenAPIStatus(taskId, 'Higgsfield');
        break;
      case 'nanobanana':
        result = await checkVideoGenAPIStatus(taskId, 'NanoBanana');
        break;
      case 'runway':
      default:
        result = await checkRunwayStatus(taskId);
        break;
    }

    console.log(`${provider} task status:`, result.status);

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error checking video status:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    
    // Provide user-friendly error messages
    let userMessage = errorMessage;
    if (errorMessage.includes('fetch') || errorMessage.includes('network')) {
      userMessage = 'Network error while checking status. Will retry automatically.';
    } else if (errorMessage.includes('after') && errorMessage.includes('retries')) {
      userMessage = 'Video service is temporarily unavailable. Status will be checked again shortly.';
    }
    
    return new Response(
      JSON.stringify({ error: userMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
