import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type VideoProvider = 'runway' | 'luma' | 'kling';

interface CheckStatusRequest {
  taskId: string;
  provider?: VideoProvider;
}

// Check Runway status
async function checkRunwayStatus(taskId: string): Promise<{ status: string; progress: number; videoUrl?: string; error?: string }> {
  const RUNWAY_API_KEY = Deno.env.get('RUNWAY_API_KEY');
  if (!RUNWAY_API_KEY) {
    throw new Error('RUNWAY_API_KEY is not configured');
  }

  const response = await fetch(`https://api.dev.runwayml.com/v1/tasks/${encodeURIComponent(taskId)}`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${RUNWAY_API_KEY}`,
      "X-Runway-Version": "2024-11-06"
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Runway status check error:', response.status, errorText);
    throw new Error(`Failed to check status: ${errorText}`);
  }

  const data = await response.json();
  
  return {
    status: data.status,
    progress: data.progress || 0,
    videoUrl: data.output?.[0] || undefined,
    error: data.failure || undefined
  };
}

// Check Luma status
async function checkLumaStatus(taskId: string): Promise<{ status: string; progress: number; videoUrl?: string; error?: string }> {
  const LUMA_API_KEY = Deno.env.get('LUMA_API_KEY');
  if (!LUMA_API_KEY) {
    throw new Error('LUMA_API_KEY is not configured');
  }

  const response = await fetch(`https://api.lumalabs.ai/dream-machine/v1/generations/${encodeURIComponent(taskId)}`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${LUMA_API_KEY}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Luma status check error:', response.status, errorText);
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

  const response = await fetch(`https://api.klingai.com/v1/videos/image2video/${encodeURIComponent(taskId)}`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${KLING_API_KEY}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Kling status check error:', response.status, errorText);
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

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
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
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
