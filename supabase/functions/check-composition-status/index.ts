import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Shotstack API environment
const SHOTSTACK_ENV = Deno.env.get('SHOTSTACK_ENV') || 'stage';
const SHOTSTACK_API_URL = `https://api.shotstack.io/${SHOTSTACK_ENV}`;

interface CheckStatusRequest {
  compositionId: string;
}

// Map Shotstack statuses to our statuses
const STATUS_MAP: Record<string, string> = {
  'queued': 'rendering',
  'fetching': 'rendering',
  'rendering': 'rendering',
  'saving': 'rendering',
  'done': 'completed',
  'failed': 'failed',
};

// Map Shotstack status to progress percentage
const PROGRESS_MAP: Record<string, number> = {
  'queued': 10,
  'fetching': 20,
  'rendering': 50,
  'saving': 80,
  'done': 100,
  'failed': 0,
};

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

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);

    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub as string;

    const SHOTSTACK_API_KEY = Deno.env.get('SHOTSTACK_API_KEY');
    if (!SHOTSTACK_API_KEY) {
      throw new Error('SHOTSTACK_API_KEY is not configured');
    }

    const body: CheckStatusRequest = await req.json();
    const compositionId = typeof body.compositionId === 'string' ? body.compositionId : '';

    if (!compositionId) {
      return new Response(
        JSON.stringify({ error: 'Composition ID is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch composition
    const { data: composition, error: compError } = await supabase
      .from('video_compositions')
      .select('id, user_id, shotstack_render_id, status, final_video_url, error_message, metadata')
      .eq('id', compositionId)
      .single();

    if (compError || !composition) {
      return new Response(
        JSON.stringify({ error: 'Composition not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify ownership
    if (composition.user_id !== userId) {
      return new Response(
        JSON.stringify({ error: 'Not authorized' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // If already completed or failed, return cached result
    if (composition.status === 'completed' && composition.final_video_url) {
      return new Response(
        JSON.stringify({
          compositionId,
          status: 'completed',
          progress: 100,
          videoUrl: composition.final_video_url,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (composition.status === 'failed') {
      return new Response(
        JSON.stringify({
          compositionId,
          status: 'failed',
          progress: 0,
          error: composition.error_message || 'Rendering failed',
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // No render ID yet - still preparing
    if (!composition.shotstack_render_id) {
      return new Response(
        JSON.stringify({
          compositionId,
          status: composition.status,
          progress: 5,
          message: 'Preparing render...',
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check Shotstack render status
    const renderId = composition.shotstack_render_id;
    console.log(`[check-composition] Checking Shotstack render: ${renderId}`);

    const statusResponse = await fetch(`${SHOTSTACK_API_URL}/render/${encodeURIComponent(renderId)}`, {
      headers: {
        'x-api-key': SHOTSTACK_API_KEY,
      },
    });

    if (!statusResponse.ok) {
      const errorText = await statusResponse.text();
      console.error('[check-composition] Shotstack status error:', statusResponse.status, errorText);
      throw new Error(`Failed to check render status: ${errorText}`);
    }

    const statusData = await statusResponse.json();
    const renderResponse = statusData.response;
    const shotstackStatus = renderResponse?.status || 'unknown';
    const mappedStatus = STATUS_MAP[shotstackStatus] || 'rendering';
    const progress = PROGRESS_MAP[shotstackStatus] || 0;

    console.log(`[check-composition] Shotstack status: ${shotstackStatus} -> ${mappedStatus}`);

    // Handle completion
    if (shotstackStatus === 'done' && renderResponse?.url) {
      const videoUrl = renderResponse.url;
      console.log(`[check-composition] Render completed: ${videoUrl}`);

      // Update composition with final video URL
      const { error: updateError } = await supabase
        .from('video_compositions')
        .update({
          status: 'completed',
          final_video_url: videoUrl,
        })
        .eq('id', compositionId);

      if (updateError) {
        console.error('[check-composition] Update error:', updateError);
      }

      // Complete credit reservation if exists
      const metadata = composition.metadata as Record<string, unknown> | null;
      const resId = metadata?.reservationId as string | undefined;
      if (resId) {
        const { error: completeError } = await supabase.rpc('complete_reservation', {
          p_reservation_id: resId,
        });
        if (completeError) {
          console.error('[check-composition] Reservation complete error:', completeError);
        }
      }

      return new Response(
        JSON.stringify({
          compositionId,
          status: 'completed',
          progress: 100,
          videoUrl,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Handle failure
    if (shotstackStatus === 'failed') {
      const errorMsg = renderResponse?.error || 'Render failed';
      console.log(`[check-composition] Render failed: ${errorMsg}`);

      // Update composition
      await supabase
        .from('video_compositions')
        .update({
          status: 'failed',
          error_message: errorMsg,
        })
        .eq('id', compositionId);

      // Refund credits
      const metadata = composition.metadata as Record<string, unknown> | null;
      const resId = metadata?.reservationId as string | undefined;
      if (resId) {
        const { error: failError } = await supabase.rpc('fail_reservation', {
          p_reservation_id: resId,
          p_error_message: errorMsg,
        });
        if (failError) {
          console.error('[check-composition] Reservation refund error:', failError);
        }
      }

      return new Response(
        JSON.stringify({
          compositionId,
          status: 'failed',
          progress: 0,
          error: errorMsg,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Still rendering
    return new Response(
      JSON.stringify({
        compositionId,
        status: mappedStatus,
        progress,
        shotstackStatus,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('[check-composition] Error:', error);
    const message = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
