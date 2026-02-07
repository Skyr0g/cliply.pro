import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PexelsSearchRequest {
  query: string;
  perPage?: number;
  orientation?: string;
  type?: 'video' | 'photo';
}

interface PexelsVideoFile {
  id: number;
  quality: string;
  file_type: string;
  width: number;
  height: number;
  link: string;
}

interface PexelsVideo {
  id: number;
  width: number;
  height: number;
  duration: number;
  image: string;
  video_files: PexelsVideoFile[];
}

interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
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

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);

    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const PEXELS_API_KEY = Deno.env.get('PEXELS_API_KEY');
    if (!PEXELS_API_KEY) {
      throw new Error('PEXELS_API_KEY is not configured');
    }

    const body: PexelsSearchRequest = await req.json();
    const query = typeof body.query === 'string' ? body.query.trim().slice(0, 200) : '';
    const perPage = typeof body.perPage === 'number' && body.perPage >= 1 && body.perPage <= 15 ? body.perPage : 5;
    const orientation = body.orientation === 'portrait' ? 'portrait' : 'landscape';
    const type = body.type === 'photo' ? 'photo' : 'video';

    if (!query) {
      return new Response(
        JSON.stringify({ error: 'Search query is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[Pexels] Searching ${type}s: "${query}", perPage: ${perPage}, orientation: ${orientation}`);

    const endpoint = type === 'video'
      ? `https://api.pexels.com/videos/search`
      : `https://api.pexels.com/v1/search`;

    const params = new URLSearchParams({
      query,
      per_page: String(perPage),
      orientation,
    });

    const response = await fetch(`${endpoint}?${params}`, {
      headers: {
        'Authorization': PEXELS_API_KEY,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Pexels] API error:', response.status, errorText);
      throw new Error(`Pexels API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();

    if (type === 'video') {
      const videos = (data.videos || []).map((v: PexelsVideo) => {
        // Pick the best HD video file (prefer 1920x1080 or closest)
        const hdFile = v.video_files
          .filter((f: PexelsVideoFile) => f.file_type === 'video/mp4')
          .sort((a: PexelsVideoFile, b: PexelsVideoFile) => {
            const aDiff = Math.abs(a.width - 1920);
            const bDiff = Math.abs(b.width - 1920);
            return aDiff - bDiff;
          })[0];

        return {
          id: v.id,
          url: hdFile?.link || v.video_files[0]?.link,
          duration: v.duration,
          width: hdFile?.width || v.width,
          height: hdFile?.height || v.height,
          thumbnail: v.image,
          quality: hdFile?.quality || 'unknown',
        };
      });

      console.log(`[Pexels] Found ${videos.length} videos`);

      return new Response(
        JSON.stringify({ results: videos, total: data.total_results || 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      const photos = (data.photos || []).map((p: PexelsPhoto) => ({
        id: p.id,
        url: p.src.large2x || p.src.large || p.src.original,
        width: p.width,
        height: p.height,
        thumbnail: p.src.medium,
      }));

      console.log(`[Pexels] Found ${photos.length} photos`);

      return new Response(
        JSON.stringify({ results: photos, total: data.total_results || 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (error: unknown) {
    console.error('[Pexels] Error:', error);
    const message = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
