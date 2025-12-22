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

    const body = await req.json();
    const taskId = typeof body.taskId === 'string' ? body.taskId : '';

    // Validate taskId format (UUID-like pattern)
    const uuidPattern = /^[a-zA-Z0-9-_]+$/;
    if (!taskId || !uuidPattern.test(taskId) || taskId.length > 100) {
      return new Response(
        JSON.stringify({ error: 'Valid Task ID is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Checking video status');

    const response = await fetch(`https://api.dev.runwayml.com/v1/tasks/${encodeURIComponent(taskId)}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${RUNWAY_API_KEY}`,
        "X-Runway-Version": "2024-11-06"
      },
    });

    if (!response.ok) {
      console.error('Runway API error:', response.status);
      
      return new Response(
        JSON.stringify({ error: 'Failed to check video status' }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log('Task status:', data.status);

    return new Response(
      JSON.stringify({ 
        status: data.status,
        progress: data.progress,
        videoUrl: data.output?.[0] || null,
        error: data.failure || null
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in check-video-status:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
