import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4?target=deno";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-idempotency-key',
};

// Tier credit costs
const TIER_CREDITS: Record<string, number> = {
  standard: 1,
  advanced: 4,
  professional: 16,
};

// Tier model mapping (for Gemini)
const TIER_MODELS: Record<string, string> = {
  standard: 'google/gemini-2.5-flash-image-preview',
  advanced: 'google/gemini-2.5-flash-image-preview',
  professional: 'google/gemini-3-pro-image-preview',
};

type ImageProvider = 'seedream' | 'gemini' | 'flux';

// Provider routing per tier:
// Standard: Seedream (cheapest) → Flux → Gemini
// Advanced/Professional: Gemini (enhanced prompts) → Flux → Seedream
const TIER_PROVIDER_CHAIN: Record<string, ImageProvider[]> = {
  standard: ['seedream', 'flux', 'gemini'],
  advanced: ['gemini', 'flux', 'seedream'],
  professional: ['gemini', 'flux', 'seedream'],
};

// For image editing (sourceImageUrl), only Gemini supports it
const EDITING_PROVIDER_CHAIN: ImageProvider[] = ['gemini'];

const ENHANCED_SYSTEM_PROMPT = `You are a world-class AI image generator. Apply these principles to every image you create:
- Professional composition following the rule of thirds
- Cinematic lighting with natural shadows and highlights
- Rich color grading with harmonious palette
- High level of detail and sharp focus on the subject
- Atmospheric depth with subtle bokeh or environmental effects
- Clean, aesthetically pleasing framing
Always produce the highest quality image possible.`;

const ENHANCED_PROMPT_SUFFIX = ', ultra high resolution, professional photography, cinematic lighting, sharp focus, masterful composition, rich details, 8K quality';

function getClientIp(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
         req.headers.get('x-real-ip') || 
         'unknown';
}

interface GenerationResult {
  imageUrl: string;
  textContent?: string;
  provider: ImageProvider;
}

// --- Provider: Seedream 4.5 (via fal.ai) ---
async function generateWithSeedream(
  prompt: string,
  falKey: string,
  imageSize = "landscape_16_9",
): Promise<GenerationResult> {
  console.log('[Seedream] Generating via fal.ai/bytedance/seedream/v4.5, size:', imageSize);

  const response = await fetch("https://fal.run/fal-ai/bytedance/seedream/v4.5/text-to-image", {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_size: imageSize,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[Seedream] API error:', response.status, errorText);
    throw new Error(`Seedream API error: ${response.status}`);
  }

  const data = await response.json();
  const imageUrl = data.images?.[0]?.url;

  if (!imageUrl) {
    console.error('[Seedream] No image in response:', JSON.stringify(data));
    throw new Error('No image in Seedream response');
  }

  console.log('[Seedream] Image generated successfully');
  return { imageUrl, provider: 'seedream' };
}

// --- Provider: Gemini (via Lovable AI Gateway) ---
async function generateWithGemini(
  fullPrompt: string,
  sourceImageUrl: string,
  model: string,
  useEnhancedPrompt: boolean,
  lovableApiKey: string,
): Promise<GenerationResult> {
  console.log(`[Gemini] Generating via ${model}`);
  const messages: unknown[] = [];

  if (useEnhancedPrompt) {
    messages.push({ role: "system", content: ENHANCED_SYSTEM_PROMPT });
  }

  if (sourceImageUrl) {
    messages.push({
      role: "user",
      content: [
        { type: "text", text: fullPrompt },
        { type: "image_url", image_url: { url: sourceImageUrl } },
      ],
    });
  } else {
    messages.push({ role: "user", content: fullPrompt });
  }

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${lovableApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model, messages, modalities: ["image", "text"] }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    const err = new Error(`Gemini API error: ${response.status}`);
    (err as any).status = response.status;
    (err as any).body = errorText;
    throw err;
  }

  const data = await response.json();
  const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
  const textContent = data.choices?.[0]?.message?.content;

  if (!imageUrl) {
    const err = new Error('No image in Gemini response');
    (err as any).status = 500;
    (err as any).noImage = true;
    throw err;
  }

  return { imageUrl, textContent, provider: 'gemini' };
}

// --- Provider: Flux 2 Pro (via fal.ai) ---
async function generateWithFlux(
  prompt: string,
  falKey: string,
  imageSize = "landscape_16_9",
): Promise<GenerationResult> {
  console.log('[Flux] Generating via fal.ai/flux-2-pro, size:', imageSize);

  const response = await fetch("https://fal.run/fal-ai/flux-2-pro", {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_size: imageSize,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[Flux] API error:', response.status, errorText);
    throw new Error(`Flux API error: ${response.status}`);
  }

  const data = await response.json();
  const imageUrl = data.images?.[0]?.url;

  if (!imageUrl) {
    console.error('[Flux] No image in response:', JSON.stringify(data));
    throw new Error('No image in Flux response');
  }

  console.log('[Flux] Image generated successfully');
  return { imageUrl, provider: 'flux' };
}

// Dispatch to provider
async function generateWithProvider(
  provider: ImageProvider,
  fullPrompt: string,
  sourceImageUrl: string,
  model: string,
  useEnhancedPrompt: boolean,
  lovableApiKey: string,
  falKey: string | undefined,
  imageSize: string,
): Promise<GenerationResult> {
  switch (provider) {
    case 'seedream':
      if (!falKey) throw new Error('FAL_KEY is not configured');
      return generateWithSeedream(fullPrompt, falKey, imageSize);
    case 'flux':
      if (!falKey) throw new Error('FAL_KEY is not configured');
      return generateWithFlux(fullPrompt, falKey, imageSize);
    case 'gemini':
      return generateWithGemini(fullPrompt, sourceImageUrl, model, useEnhancedPrompt, lovableApiKey);
  }
}

// Check if error is user-side (should NOT trigger fallback)
function isUserError(err: any): boolean {
  const status = err?.status;
  return status === 400 || status === 401 || status === 402;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const idempotencyKey = req.headers.get('x-idempotency-key') || crypto.randomUUID();
  const clientIp = getClientIp(req);
  let reservationId: string | null = null;

  try {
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

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY is not configured');
    const FAL_KEY = Deno.env.get('FAL_KEY');

    const body = await req.json();
    const prompt = typeof body.prompt === 'string' ? body.prompt.slice(0, 1000) : '';
    const styleModifier = typeof body.styleModifier === 'string' ? body.styleModifier.slice(0, 500) : '';
    const sourceImageUrl = typeof body.sourceImageUrl === 'string' ? body.sourceImageUrl : '';
    const projectId = typeof body.projectId === 'string' ? body.projectId : null;
    const tier = typeof body.tier === 'string' && ['standard', 'advanced', 'professional'].includes(body.tier) 
      ? body.tier : 'standard';
    // Social format image size (e.g. landscape_16_9, square_hd, portrait_16_9)
    const validSizes = ['landscape_16_9', 'square_hd', 'portrait_16_9', 'landscape_4_3', 'portrait_4_3', 'square'];
    const imageSize = typeof body.imageSize === 'string' && validSizes.includes(body.imageSize)
      ? body.imageSize : 'landscape_16_9';

    const creditCost = TIER_CREDITS[tier] || 1;
    const model = TIER_MODELS[tier] || TIER_MODELS.standard;
    const useEnhancedPrompt = tier === 'advanced' || tier === 'professional';

    console.log(`[Tier] ${tier}, credits: ${creditCost}, model: ${model}, enhanced: ${useEnhancedPrompt}`);

    if (!prompt || prompt.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Prompt is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (sourceImageUrl && !sourceImageUrl.startsWith('http')) {
      return new Response(
        JSON.stringify({ error: 'Invalid source image URL' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ATOMIC CREDIT RESERVATION
    console.log(`[CostProtection] Reserving ${creditCost} credits for image (${tier}), idempotency: ${idempotencyKey}`);
    
    const { data: reserveResult, error: reserveError } = await supabase.rpc('reserve_credits', {
      p_idempotency_key: idempotencyKey,
      p_operation_type: 'image',
      p_provider: 'lovable',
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

    // Build full prompt with AI-based style enrichment
    let fullPrompt = prompt;

    // When editing a source image, prepend an explicit instruction to transform the photo
    if (sourceImageUrl) {
      fullPrompt = `Transform and edit this photo by applying the following style and effects. Keep the person's face and identity clearly recognizable. Style to apply: ${fullPrompt}`;
      console.log('[Editing] Prepended transform instruction for source image');
    }
    
    if (styleModifier && styleModifier.trim().length > 0) {
      try {
        console.log('[PromptEnrichment] Enriching prompt with style:', styleModifier.slice(0, 100));
        const enrichResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash-lite",
            messages: [
              {
                role: "system",
                content: `You are an expert image prompt engineer. Given a user's image description and a style modifier, rewrite the prompt into a single, cohesive, detailed image generation prompt that naturally incorporates the style. Keep the user's core subject/scene intact but weave in the style elements seamlessly. Output ONLY the rewritten prompt, nothing else. Keep it under 300 words.`
              },
              {
                role: "user",
                content: `User prompt: "${prompt}"\nStyle: "${styleModifier}"\n\nRewrite into a single cohesive prompt:`
              }
            ],
            max_tokens: 500,
            temperature: 0.7,
          }),
        });

        if (enrichResponse.ok) {
          const enrichData = await enrichResponse.json();
          const enrichedPrompt = enrichData.choices?.[0]?.message?.content?.trim();
          if (enrichedPrompt && enrichedPrompt.length > 10) {
            fullPrompt = enrichedPrompt;
            console.log('[PromptEnrichment] Enriched prompt:', fullPrompt.slice(0, 200));
          } else {
            console.warn('[PromptEnrichment] Empty result, falling back to concatenation');
            fullPrompt = `${prompt}, ${styleModifier}`;
          }
        } else {
          console.warn('[PromptEnrichment] API error, falling back to concatenation:', enrichResponse.status);
          fullPrompt = `${prompt}, ${styleModifier}`;
        }
      } catch (enrichErr) {
        console.warn('[PromptEnrichment] Failed, falling back to concatenation:', enrichErr);
        fullPrompt = `${prompt}, ${styleModifier}`;
      }
    }

    if (useEnhancedPrompt) {
      fullPrompt = fullPrompt + ENHANCED_PROMPT_SUFFIX;
    }

    // Determine provider chain based on tier and whether it's editing
    const providerChain = sourceImageUrl 
      ? EDITING_PROVIDER_CHAIN 
      : (TIER_PROVIDER_CHAIN[tier] || TIER_PROVIDER_CHAIN.standard);

    console.log(`[Router] Provider chain for ${tier}: ${providerChain.join(' → ')}${sourceImageUrl ? ' (editing mode)' : ''}`);

    // --- Generation with fallback chain ---
    let result: GenerationResult | null = null;
    const errors: string[] = [];

    for (const provider of providerChain) {
      try {
        result = await generateWithProvider(
          provider, fullPrompt, sourceImageUrl, model, useEnhancedPrompt, LOVABLE_API_KEY, FAL_KEY, imageSize
        );
        break; // success
      } catch (err: any) {
        const errMsg = err.message || 'Unknown error';
        errors.push(`${provider}: ${errMsg}`);
        console.error(`[${provider}] Failed: ${errMsg}`);

        // Don't fallback on user errors
        if (isUserError(err)) {
          if (reservationId) {
            await supabase.rpc('fail_reservation', {
              p_reservation_id: reservationId,
              p_error_message: errMsg,
            });
          }

          const status = err.status || 500;
          if (status === 429) {
            return new Response(
              JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
              { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '60' } }
            );
          }
          if (status === 402) {
            return new Response(
              JSON.stringify({ error: 'Credits exhausted. Please add more credits.' }),
              { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          return new Response(
            JSON.stringify({ error: 'Failed to generate image' }),
            { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Continue to next provider in chain
        console.log(`[Router] Falling back to next provider...`);
      }
    }

    if (!result) {
      // All providers failed - refund
      if (reservationId) {
        console.log(`[CostProtection] Refunding credits - all providers failed: ${reservationId}`);
        await supabase.rpc('fail_reservation', {
          p_reservation_id: reservationId,
          p_error_message: errors.join('; '),
        });
      }
      return new Response(
        JSON.stringify({ error: 'Failed to generate image' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Complete the reservation
    console.log(`[CostProtection] Completing reservation: ${reservationId}, provider: ${result.provider}`);
    const { error: completeError } = await supabase.rpc('complete_reservation', {
      p_reservation_id: reservationId,
    });

    if (completeError) {
      console.error('[CostProtection] Failed to complete reservation:', completeError);
    }

    return new Response(
      JSON.stringify({ 
        imageUrl: result.imageUrl,
        reservationId,
        provider: result.provider,
        message: result.textContent || 'Image generated successfully'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in generate-image:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
