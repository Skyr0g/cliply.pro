import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Shotstack API environment (stage for sandbox, v1 for production)
const SHOTSTACK_ENV = Deno.env.get('SHOTSTACK_ENV') || 'stage';
const SHOTSTACK_API_URL = `https://api.shotstack.io/${SHOTSTACK_ENV}`;

interface ShotstackRenderRequest {
  compositionId: string;
}

interface SegmentRow {
  id: string;
  segment_index: number;
  text: string;
  duration: number;
  media_type: string;
  media_url: string | null;
  thumbnail_url: string | null;
  status: string;
}

interface CompositionRow {
  id: string;
  user_id: string;
  title: string;
  script: string;
  audio_url: string | null;
  total_duration: number;
  caption_config: Record<string, unknown> | null;
  status: string;
  metadata: Record<string, unknown> | null;
}

// Build Shotstack JSON timeline from segments
function buildTimeline(
  segments: SegmentRow[],
  audioUrl: string | null,
  totalDuration: number
): Record<string, unknown> {
  // Video track: sequence of stock footage clips
  const videoClips = segments
    .filter(seg => seg.media_url)
    .sort((a, b) => a.segment_index - b.segment_index)
    .map((seg, _index, arr) => {
      // Calculate start time based on cumulative durations of previous segments
      let startTime = 0;
      for (const s of arr) {
        if (s.segment_index < seg.segment_index) {
          startTime += s.duration;
        }
      }

      const clip: Record<string, unknown> = {
        asset: {
          type: 'video',
          src: seg.media_url,
          trim: 0,
        },
        start: startTime,
        length: seg.duration,
        fit: 'crop',
        // Add transitions between clips
        transition: {
          in: seg.segment_index === 0 ? 'fade' : 'fade',
          out: 'fade',
        },
      };

      return clip;
    });

  // For segments without media, use a black placeholder with text
  const placeholderClips = segments
    .filter(seg => !seg.media_url)
    .sort((a, b) => a.segment_index - b.segment_index)
    .map(seg => {
      let startTime = 0;
      for (const s of segments) {
        if (s.segment_index < seg.segment_index) {
          startTime += s.duration;
        }
      }

      return {
        asset: {
          type: 'title' as const,
          text: seg.text.slice(0, 100),
          style: 'minimal',
          size: 'small',
        },
        start: startTime,
        length: seg.duration,
      };
    });

  // Combine all clips into tracks (video on bottom, placeholders on top)
  const tracks: Record<string, unknown>[] = [];
  
  if (placeholderClips.length > 0) {
    tracks.push({ clips: placeholderClips });
  }
  
  if (videoClips.length > 0) {
    tracks.push({ clips: videoClips });
  }

  // If no clips at all, create a minimal title track
  if (tracks.length === 0) {
    tracks.push({
      clips: [{
        asset: {
          type: 'title',
          text: 'Video',
          style: 'minimal',
        },
        start: 0,
        length: Math.max(5, totalDuration),
      }],
    });
  }

  const timeline: Record<string, unknown> = {
    background: '#000000',
    tracks,
  };

  // Add audio soundtrack if available
  if (audioUrl) {
    timeline.soundtrack = {
      src: audioUrl,
      effect: 'fadeOut',
    };
  }

  return timeline;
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

    const body: ShotstackRenderRequest = await req.json();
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
      .select('*')
      .eq('id', compositionId)
      .single();

    if (compError || !composition) {
      console.error('[shotstack-render] Composition not found:', compError);
      return new Response(
        JSON.stringify({ error: 'Composition not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const comp = composition as CompositionRow;

    // Verify ownership
    if (comp.user_id !== userId) {
      return new Response(
        JSON.stringify({ error: 'Not authorized' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch segments
    const { data: segments, error: segError } = await supabase
      .from('video_segments')
      .select('*')
      .eq('composition_id', compositionId)
      .order('segment_index', { ascending: true });

    if (segError) {
      console.error('[shotstack-render] Segments fetch error:', segError);
      throw new Error('Failed to fetch segments');
    }

    const segmentRows = (segments || []) as SegmentRow[];
    console.log(`[shotstack-render] Building timeline with ${segmentRows.length} segments`);

    // Build Shotstack JSON timeline
    const timeline = buildTimeline(segmentRows, comp.audio_url, comp.total_duration);

    const renderPayload = {
      timeline,
      output: {
        format: 'mp4',
        resolution: 'hd',
        aspectRatio: '16:9',
      },
    };

    console.log('[shotstack-render] Submitting render to Shotstack...');
    console.log('[shotstack-render] Payload:', JSON.stringify(renderPayload).slice(0, 500));

    // Submit to Shotstack
    const renderResponse = await fetch(`${SHOTSTACK_API_URL}/render`, {
      method: 'POST',
      headers: {
        'x-api-key': SHOTSTACK_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(renderPayload),
    });

    if (!renderResponse.ok) {
      const errorText = await renderResponse.text();
      console.error('[shotstack-render] Shotstack API error:', renderResponse.status, errorText);
      
      // Update composition status to failed
      await supabase
        .from('video_compositions')
        .update({ 
          status: 'failed',
          error_message: `Shotstack error: ${errorText.slice(0, 500)}`,
        })
        .eq('id', compositionId);

      throw new Error(`Shotstack render failed (${renderResponse.status}): ${errorText}`);
    }

    const renderData = await renderResponse.json();
    const renderId = renderData.response?.id;

    if (!renderId) {
      console.error('[shotstack-render] No render ID in response:', JSON.stringify(renderData));
      throw new Error('No render ID received from Shotstack');
    }

    console.log(`[shotstack-render] Render submitted: ${renderId}`);

    // Update composition with render ID
    const { error: updateError } = await supabase
      .from('video_compositions')
      .update({
        shotstack_render_id: renderId,
        status: 'rendering',
      })
      .eq('id', compositionId);

    if (updateError) {
      console.error('[shotstack-render] Update error:', updateError);
    }

    return new Response(
      JSON.stringify({
        compositionId,
        renderId,
        status: 'rendering',
        message: 'Video render submitted to Shotstack',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('[shotstack-render] Error:', error);
    const message = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
