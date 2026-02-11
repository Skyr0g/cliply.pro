import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-idempotency-key',
};

interface ComposeVideoRequest {
  script: string;
  title?: string;
  voiceId?: string;
  captionConfig?: Record<string, unknown>;
  userMediaUrls?: string[];
  sourceImageUrls?: string[];
  duration?: number;
  videoCategory?: string;
  sourceImageUrl?: string;
}

interface ScriptSegment {
  text: string;
  searchQuery: string;
  duration: number;
}

// Search Pexels for stock video matching a query
async function searchPexels(query: string, apiKey: string): Promise<{ url: string; duration: number; thumbnail: string } | null> {
  try {
    const params = new URLSearchParams({
      query,
      per_page: '3',
      orientation: 'landscape',
    });

    const response = await fetch(`https://api.pexels.com/videos/search?${params}`, {
      headers: { 'Authorization': apiKey },
    });

    if (!response.ok) {
      console.error(`[Pexels] Search failed for "${query}":`, response.status);
      return null;
    }

    const data = await response.json();
    const videos = data.videos || [];

    if (videos.length === 0) {
      console.log(`[Pexels] No results for "${query}"`);
      return null;
    }

    // Pick the first video, select HD mp4 file
    const video = videos[0];
    const hdFile = video.video_files
      ?.filter((f: { file_type: string }) => f.file_type === 'video/mp4')
      ?.sort((a: { width: number }, b: { width: number }) => {
        const aDiff = Math.abs(a.width - 1920);
        const bDiff = Math.abs(b.width - 1920);
        return aDiff - bDiff;
      })?.[0];

    return {
      url: hdFile?.link || video.video_files?.[0]?.link,
      duration: video.duration || 5,
      thumbnail: video.image || '',
    };
  } catch (err) {
    console.error(`[Pexels] Error searching for "${query}":`, err);
    return null;
  }
}

// Generate TTS audio using ElevenLabs
async function generateTTS(
  text: string,
  voiceId: string,
  supabaseUrl: string,
  supabaseKey: string,
  userId: string
): Promise<string | null> {
  try {
    const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY');
    if (!ELEVENLABS_API_KEY) {
      console.error('[TTS] ELEVENLABS_API_KEY not configured');
      return null;
    }

    console.log('[TTS] Generating audio...');
    
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': ELEVENLABS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.5,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!response.ok) {
      console.error('[TTS] ElevenLabs error:', response.status);
      return null;
    }

    const audioBuffer = await response.arrayBuffer();
    console.log(`[TTS] Audio generated: ${audioBuffer.byteLength} bytes`);

    // Upload to Supabase storage using service role
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const audioFileName = `narration-${userId}-${Date.now()}.mp3`;
    const { error: uploadError } = await adminClient.storage
      .from('generated-content')
      .upload(audioFileName, audioBuffer, {
        contentType: 'audio/mpeg',
        upsert: false,
      });

    if (uploadError) {
      console.error('[TTS] Upload error:', uploadError);
      return null;
    }

    const { data: urlData } = adminClient.storage
      .from('generated-content')
      .getPublicUrl(audioFileName);

    console.log('[TTS] Audio uploaded:', urlData.publicUrl);
    return urlData.publicUrl;
  } catch (err) {
    console.error('[TTS] Error:', err);
    return null;
  }
}

// Expand a short prompt into a full narration script for the target duration
async function expandPromptToScript(prompt: string, targetDuration: number): Promise<string> {
  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
  if (!LOVABLE_API_KEY) {
    throw new Error('LOVABLE_API_KEY is not configured');
  }

  // ~150 words per minute → calculate target word count
  const targetWords = Math.ceil((targetDuration / 60) * 150);

  const systemPrompt = `You are a professional video script writer. Given a short video concept/prompt, expand it into a detailed narration script suitable for a ${targetDuration}-second video.

Rules:
- Write approximately ${targetWords} words (for ~${targetDuration} seconds of narration at 150 words/min)
- Write in a cinematic, engaging narration style
- Break into natural paragraphs representing visual scenes
- Each scene should describe a distinct visual moment
- Keep the same language as the input prompt
- Return ONLY the narration script text, no formatting or metadata`;

  const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${LOVABLE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'google/gemini-2.5-flash',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Expand this concept into a ${targetDuration}-second narration script (~${targetWords} words):\n\n${prompt}` },
      ],
    }),
  });

  if (!response.ok) {
    console.error('[AI] Script expansion failed:', response.status);
    throw new Error('Failed to expand prompt into script');
  }

  const data = await response.json();
  const expandedScript = data.choices?.[0]?.message?.content?.trim() || '';

  if (!expandedScript) {
    throw new Error('AI returned empty script');
  }

  console.log(`[compose-video] Expanded prompt (${prompt.length} chars) to script (${expandedScript.length} chars, ~${expandedScript.split(/\s+/).length} words)`);
  return expandedScript;
}

// Use AI to split script into segments with visual search queries
async function splitScriptIntoSegments(script: string, targetDuration: number): Promise<ScriptSegment[]> {
  const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
  if (!LOVABLE_API_KEY) {
    throw new Error('LOVABLE_API_KEY is not configured');
  }

  // Calculate expected segment count (aim for 5-8s per segment)
  const idealSegmentDuration = 6;
  const expectedSegments = Math.max(2, Math.ceil(targetDuration / idealSegmentDuration));

  const systemPrompt = `You are a video production assistant. Your job is to split a narration script into visual segments for a stock footage video.

The target total duration is ${targetDuration} seconds. You should create approximately ${expectedSegments} segments.

For each segment:
- "text": The narration text for this segment
- "searchQuery": 2-4 English keywords to search for matching stock footage on Pexels (always in English, even if script is in another language)
- "duration": Estimated narration duration in seconds (based on ~150 words/minute)

Rules:
- Each segment should be 4-8 seconds long
- The sum of all segment durations MUST be approximately ${targetDuration} seconds (within ±5 seconds)
- Split at natural sentence boundaries
- Make search queries visually descriptive and specific
- If the script is shorter than needed, extend segment durations to fill the target time
- Return valid JSON array only, no markdown

Example output:
[
  {"text": "The sun rises over the calm ocean.", "searchQuery": "sunrise ocean calm waves", "duration": 6},
  {"text": "Birds fly across the golden sky.", "searchQuery": "birds flying golden sky sunset", "duration": 5}
]`;

  const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${LOVABLE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'google/gemini-2.5-flash',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Split this script into ~${expectedSegments} visual segments totaling ~${targetDuration} seconds:\n\n${script}` },
      ],
    }),
  });

  if (!response.ok) {
    console.error('[AI] Script splitting failed:', response.status);
    throw new Error('Failed to split script into segments');
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '';

  // Extract JSON from response (handle markdown code blocks)
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    console.error('[AI] Could not parse segments from response:', content);
    throw new Error('Failed to parse script segments');
  }

  try {
    const segments: ScriptSegment[] = JSON.parse(jsonMatch[0]);
    
    // Validate segments
    if (!Array.isArray(segments) || segments.length === 0) {
      throw new Error('No segments parsed');
    }

    // Sanitize durations
    const parsedSegments = segments.map(seg => ({
      text: typeof seg.text === 'string' ? seg.text.slice(0, 500) : '',
      searchQuery: typeof seg.searchQuery === 'string' ? seg.searchQuery.slice(0, 200) : 'nature landscape',
      duration: typeof seg.duration === 'number' ? Math.max(3, Math.min(15, seg.duration)) : 5,
    })).filter(seg => seg.text.length > 0);

    // Adjust durations to match target
    const currentTotal = parsedSegments.reduce((sum, s) => sum + s.duration, 0);
    if (currentTotal > 0 && Math.abs(currentTotal - targetDuration) > 3) {
      const ratio = targetDuration / currentTotal;
      parsedSegments.forEach(seg => {
        seg.duration = Math.max(3, Math.min(15, Math.round(seg.duration * ratio)));
      });
      
      // Fix rounding errors by adjusting the last segment
      const adjustedTotal = parsedSegments.reduce((sum, s) => sum + s.duration, 0);
      const diff = targetDuration - adjustedTotal;
      if (parsedSegments.length > 0) {
        parsedSegments[parsedSegments.length - 1].duration = Math.max(3,
          parsedSegments[parsedSegments.length - 1].duration + diff
        );
      }
    }

    return parsedSegments;
  } catch (parseErr) {
    console.error('[AI] JSON parse error:', parseErr, 'Content:', jsonMatch[0]);
    throw new Error('Failed to parse script segments JSON');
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

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);

    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub as string;
    console.log("[compose-video] User:", userId);

    // Parse request
    const body: ComposeVideoRequest = await req.json();
    const script = typeof body.script === 'string' ? body.script.trim().slice(0, 5000) : '';
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 100) : script.slice(0, 50);
    const voiceId = typeof body.voiceId === 'string' ? body.voiceId.slice(0, 50) : 'EXAVITQu4vr4xnSDxMaL';
    const captionConfig = body.captionConfig || {};
    const requestedDuration = typeof body.duration === 'number' ? Math.max(10, Math.min(180, body.duration)) : 60;
    const videoCategory = typeof body.videoCategory === 'string' ? body.videoCategory : 'script-to-video';

    // Parse user-provided source images
    const sourceImageUrls: string[] = Array.isArray(body.sourceImageUrls)
      ? body.sourceImageUrls.filter((u: unknown) => typeof u === 'string' && (u as string).startsWith('http')).slice(0, 6)
      : [];
    // Legacy single image fallback
    if (sourceImageUrls.length === 0 && typeof body.sourceImageUrl === 'string' && body.sourceImageUrl.startsWith('http')) {
      sourceImageUrls.push(body.sourceImageUrl);
    }
    console.log(`[compose-video] User provided ${sourceImageUrls.length} source images`);

    if (!script) {
      return new Response(
        JSON.stringify({ error: 'Script is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const PEXELS_API_KEY = Deno.env.get('PEXELS_API_KEY');
    if (!PEXELS_API_KEY) {
      throw new Error('PEXELS_API_KEY is not configured');
    }

    // Determine if the script needs expanding (short prompts vs full scripts)
    const wordCount = script.split(/\s+/).length;
    const estimatedScriptDuration = Math.ceil((wordCount / 150) * 60);
    const needsExpansion = videoCategory !== 'script-to-video' || estimatedScriptDuration < requestedDuration * 0.5;

    let fullScript = script;
    if (needsExpansion) {
      console.log(`[compose-video] Script too short (~${estimatedScriptDuration}s) for ${requestedDuration}s video. Expanding...`);
      fullScript = await expandPromptToScript(script, requestedDuration);
    }

    // Recalculate after potential expansion
    const finalWordCount = fullScript.split(/\s+/).length;
    const estimatedDuration = Math.ceil((finalWordCount / 150) * 60);

    // Credit cost for composition
    const creditCost = Math.max(20, Math.ceil(requestedDuration / 10) * 5); // 5 credits per 10s, min 20

    // Reserve credits
    console.log(`[compose-video] Reserving ${creditCost} credits, duration ~${estimatedDuration}s`);
    
    const { data: reserveResult, error: reserveError } = await supabase.rpc('reserve_credits', {
      p_idempotency_key: idempotencyKey,
      p_operation_type: 'composition',
      p_provider: 'shotstack',
      p_credits: creditCost,
      p_client_ip: clientIp,
    });

    if (reserveError) {
      console.error('[compose-video] Reserve error:', reserveError);
      return new Response(
        JSON.stringify({ error: 'Failed to process request. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const reserveData = reserveResult as Array<{ success: boolean; reservation_id: string | null; message: string; balance_after: number }>;
    
    if (!reserveData?.[0]?.success) {
      const message = reserveData?.[0]?.message || 'Failed to reserve credits';
      const isRateLimit = message.includes('Rate limit') || message.includes('concurrent');
      const isInsufficientCredits = message.includes('Insufficient');
      
      return new Response(
        JSON.stringify({ error: message }),
        { 
          status: isRateLimit ? 429 : (isInsufficientCredits ? 402 : 400), 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    reservationId = reserveData[0].reservation_id;
    console.log(`[compose-video] Credits reserved: ${reservationId}`);

    // Step 1: Split script into segments using AI
    console.log(`[compose-video] Step 1: Splitting script into ${requestedDuration}s segments...`);
    const segments = await splitScriptIntoSegments(fullScript, requestedDuration);
    console.log(`[compose-video] Got ${segments.length} segments, total ~${segments.reduce((s, seg) => s + seg.duration, 0)}s`);

    // Step 2: Generate TTS audio
    console.log('[compose-video] Step 2: Generating TTS audio...');
    const audioUrl = await generateTTS(fullScript, voiceId, supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, userId);
    console.log('[compose-video] Audio URL:', audioUrl ? 'generated' : 'failed');

    // Step 3: Search Pexels for each segment (parallel)
    console.log('[compose-video] Step 3: Searching Pexels for stock footage...');
    const pexelsResults = await Promise.all(
      segments.map(seg => searchPexels(seg.searchQuery, PEXELS_API_KEY))
    );

    // Step 4: Calculate total duration
    const totalDuration = segments.reduce((sum, seg) => sum + seg.duration, 0);

    // Step 5: Create composition in database
    console.log('[compose-video] Step 5: Creating composition in database...');
    
    const { data: composition, error: compError } = await supabase
      .from('video_compositions')
      .insert({
        user_id: userId,
        title,
        script: fullScript,
        voice_id: voiceId,
        audio_url: audioUrl,
        total_duration: totalDuration,
        caption_config: captionConfig,
        status: 'segments_ready',
        metadata: {
          reservationId,
          estimatedDuration,
          requestedDuration,
          creditCost,
          segmentCount: segments.length,
          videoCategory,
          originalPrompt: needsExpansion ? script : undefined,
        },
      })
      .select('id')
      .single();

    if (compError || !composition) {
      console.error('[compose-video] DB error:', compError);
      throw new Error('Failed to create composition');
    }

    const compositionId = composition.id;
    console.log('[compose-video] Composition created:', compositionId);

    // Step 6: Create segments in database
    // Distribute user images evenly across segments, fill rest with Pexels
    const segmentInserts = segments.map((seg, index) => {
      // Assign user image if available (distribute evenly)
      let userImageUrl: string | null = null;
      if (sourceImageUrls.length > 0) {
        // Evenly spread images: e.g. 3 images across 9 segments → indices 0,3,6
        const spacing = Math.max(1, Math.floor(segments.length / sourceImageUrls.length));
        const imageIndex = Math.floor(index / spacing);
        if (imageIndex < sourceImageUrls.length && index % spacing === 0) {
          userImageUrl = sourceImageUrls[imageIndex];
        }
      }

      const pexelsResult = pexelsResults[index];
      const hasUserImage = !!userImageUrl;
      
      return {
        composition_id: compositionId,
        user_id: userId,
        segment_index: index,
        text: seg.text,
        duration: seg.duration,
        media_type: hasUserImage ? 'user_upload' : 'stock',
        media_query: seg.searchQuery,
        media_url: hasUserImage ? userImageUrl : (pexelsResult?.url || null),
        thumbnail_url: hasUserImage ? userImageUrl : (pexelsResult?.thumbnail || null),
        status: (hasUserImage || pexelsResult?.url) ? 'ready' : 'pending',
        metadata: {
          pexelsResult: (!hasUserImage && pexelsResult) ? { duration: pexelsResult.duration } : null,
          userImage: hasUserImage,
        },
      };
    });

    const { error: segError } = await supabase
      .from('video_segments')
      .insert(segmentInserts);

    if (segError) {
      console.error('[compose-video] Segments DB error:', segError);
      throw new Error('Failed to create segments');
    }

    const userImageCount = segmentInserts.filter(s => s.media_type === 'user_upload').length;
    console.log(`[compose-video] ${segmentInserts.length} segments created (${userImageCount} with user images)`);

    // Check how many segments got media
    const readyCount = segmentInserts.filter(s => s.media_url).length;
    const totalCount = segmentInserts.length;

    return new Response(
      JSON.stringify({
        compositionId,
        totalDuration,
        segmentCount: totalCount,
        readySegments: readyCount,
        audioUrl,
        status: 'segments_ready',
        message: `Composition created with ${totalCount} segments (${readyCount} with media ready)`,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('[compose-video] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';

    // Refund credits on failure
    if (reservationId) {
      try {
        const authHeader = req.headers.get("Authorization");
        const supabase = createClient(
          Deno.env.get("SUPABASE_URL")!,
          Deno.env.get("SUPABASE_ANON_KEY")!,
          { global: { headers: { Authorization: authHeader || '' } } }
        );

        await supabase.rpc('fail_reservation', {
          p_reservation_id: reservationId,
          p_error_message: errorMessage,
        });
        console.log('[compose-video] Credits refunded');
      } catch (refundErr) {
        console.error('[compose-video] Refund failed:', refundErr);
      }
    }

    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
