import { useState, useEffect, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ImageUpload } from './ImageUpload';
import { MultiImageUpload } from './MultiImageUpload';
import { TextFileUpload } from './TextFileUpload';
import { StyleSelector } from './StyleSelector';
import { ResultActions } from './ResultActions';
import { FolderSelector } from './FolderSelector';
import { VideoPlayer } from './VideoPlayer';
import { VideoWithNarration } from './VideoWithNarration';
import { NarrationSettings, NarrationConfig } from './NarrationSettings';
import { ScriptGeneratorCompact } from './ScriptGeneratorCompact';
import { ScriptPreviewPlayer } from './ScriptPreviewPlayer';
import { CaptionConfig } from './CaptionSettings';
import { VideoProviderSelector, VideoProvider } from './VideoProviderSelector';
import { VideoCategorySelector, VideoCategory, CategoryExample } from './VideoCategorySelector';
import { ImageCategorySelector, ImageCategory, CategoryImageExample } from './ImageCategorySelector';
import { VideoDurationSelector } from './VideoDurationSelector';
import { MagicEraser } from './MagicEraser';
import { ImageTierSelector, ImageTier, IMAGE_TIER_CREDITS } from './ImageTierSelector';
import { SocialFormatSelector, SocialPlatform, SOCIAL_FORMATS, PLATFORM_TO_IMAGE_SIZE } from './SocialFormatSelector';
import { VideoFrameExtractor } from './VideoFrameExtractor';
import { useCredits, CreditProvider } from '@/hooks/useCredits';
import { PROVIDER_COSTS } from './CreditsDisplay';
import { InsufficientCreditsDialog } from './InsufficientCreditsDialog';
import { 
  Image as ImageIcon, 
  Video, 
  Sparkles, 
  Loader2,
  AlertCircle,
  Play,
  Coins
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

type ContentType = 'image' | 'video';

interface Style {
  id: string;
  name: string;
  description: string | null;
  prompt_modifier: string;
  category: string;
  is_predefined: boolean;
}

interface GenerationResult {
  url: string;
  type: ContentType;
}

interface StudioCreatorProps {
  onGenerationStarted?: () => void;
  initialContentType?: ContentType;
}

export const StudioCreator = ({ onGenerationStarted, initialContentType = 'video' }: StudioCreatorProps) => {
  const { t } = useTranslation();
  const [contentType, setContentType] = useState<ContentType>(initialContentType);
  const [videoCategory, setVideoCategory] = useState<VideoCategory | null>('prompt-to-video');
  const [imageCategory, setImageCategory] = useState<ImageCategory | null>(null);
  const [prompt, setPrompt] = useState('');
  const [musicPrompt, setMusicPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [sourceImages, setSourceImages] = useState<string[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<Style | null>(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [videoTaskId, setVideoTaskId] = useState<string | null>(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const [showFolderSelector, setShowFolderSelector] = useState(false);
  const [savedProjectId, setSavedProjectId] = useState<string | null>(null);
  const [narrationConfig, setNarrationConfig] = useState<NarrationConfig>({
    voiceId: 'EXAVITQu4vr4xnSDxMaL',
    captionConfig: {
      enabled: true,
      style: 'bold',
      position: 'bottom',
      fontSize: 24,
      color: '#FFFFFF',
      backgroundColor: 'transparent',
    },
  });
  const [videoProvider, setVideoProvider] = useState<VideoProvider>('luma');
  const [activeProvider, setActiveProvider] = useState<VideoProvider>('luma');
  const [showMagicEraser, setShowMagicEraser] = useState(false);
  const [videoDuration, setVideoDuration] = useState(5);
  const [imageTier, setImageTier] = useState<ImageTier>('standard');
  const [selectedExampleId, setSelectedExampleId] = useState<string | null>(null);
  const [socialFormat, setSocialFormat] = useState<SocialPlatform>('default');
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const [extractedFrameUrl, setExtractedFrameUrl] = useState<string | null>(null);
  const [showInsufficientCredits, setShowInsufficientCredits] = useState(false);
  const [insufficientCreditsInfo, setInsufficientCreditsInfo] = useState({ needed: 0, current: 0 });

  // Estimate script duration based on word count (~150 words per minute for narration)
  // Clamped to max 10s since providers only support 5-10 second clips
  const estimatedScriptDuration = useMemo(() => {
    if (videoCategory !== 'script-to-video' || !prompt.trim()) return null;
    const wordCount = prompt.trim().split(/\s+/).length;
    const wordsPerMinute = 150;
    const seconds = Math.ceil((wordCount / wordsPerMinute) * 60);
    return Math.max(5, Math.min(180, seconds));
  }, [videoCategory, prompt]);

  // Clamp duration to 10s when leaving hybrid mode
  useEffect(() => {
    if (videoCategory !== 'script-to-video' && videoDuration > 10) {
      setVideoDuration(10);
    }
  }, [videoCategory, videoDuration]);
  
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { balance, checkCredits, deductCredits } = useCredits();

  const handleVideoExampleSelect = (example: CategoryExample) => {
    if (videoCategory === 'music-to-video') {
      // For music-to-video, examples describe the music
      if (example.prompt) {
        setMusicPrompt(example.prompt);
      }
      if (example.script) {
        setMusicPrompt(example.script);
      }
    } else {
      if (example.prompt) {
        setPrompt(example.prompt);
      }
      if (example.script) {
        setPrompt(example.script);
      }
    }
    setSelectedExampleId(example.id);
    toast.success(`Example "${example.title}" loaded`);
  };

  const handleImageExampleSelect = (example: CategoryImageExample) => {
    if (example.prompt) {
      // When a source image is uploaded, extract only the style/technique from the example
      // instead of replacing the entire prompt (which may describe a different subject)
      if (sourceImage) {
        // Extract style keywords from the example prompt (everything after the subject description)
        const styleKeywords = extractStyleFromPrompt(example.prompt);
        setPrompt(styleKeywords);
        toast.success(`Style from "${example.title}" applied — describe your image subject above`);
      } else {
        setPrompt(example.prompt);
        toast.success(`Example "${example.title}" loaded`);
      }
    }
    setSelectedExampleId(example.id);
  };

  // Extract style/technique descriptors from an example prompt, removing the specific subject
  const extractStyleFromPrompt = (examplePrompt: string): string => {
    // Common style-related keywords to keep
    const stylePatterns = [
      /dramatic\s+\w*/gi, /cinematic\s+\w*/gi, /professional\s+\w*/gi,
      /studio\s+\w*/gi, /soft\s+\w*/gi, /natural\s+\w*/gi,
      /neon\s+\w*/gi, /golden\s+\w*/gi, /warm\s+\w*/gi,
      /minimal\w*/gi, /vintage\s*\w*/gi, /retro\s*\w*/gi,
      /shallow\s+depth\s+of\s+field/gi, /bokeh/gi, /8K/gi, /4K/gi,
      /hyper\s*\w*/gi, /ultra\s+\w*/gi, /high\s+\w*/gi,
      /aesthetic/gi, /composition/gi, /lighting/gi, /shadows/gi,
      /reflective\s+surface/gi, /clean\s+background/gi,
      /\d+mm\s+lens/gi, /long\s+exposure/gi,
    ];

    // Split prompt by commas and filter for style-related phrases
    const parts = examplePrompt.split(',').map(p => p.trim());
    const styleParts = parts.filter(part => {
      const lower = part.toLowerCase();
      return stylePatterns.some(pattern => {
        pattern.lastIndex = 0;
        return pattern.test(part);
      }) || 
      lower.includes('lighting') || lower.includes('style') || 
      lower.includes('quality') || lower.includes('aesthetic') ||
      lower.includes('tone') || lower.includes('color') ||
      lower.includes('resolution') || lower.includes('detailed') ||
      lower.includes('photography') || lower.includes('artistic');
    });

    if (styleParts.length > 0) {
      return styleParts.join(', ');
    }

    // Fallback: take the last ~60% of the prompt (usually style descriptors)
    const halfIndex = Math.floor(parts.length * 0.4);
    return parts.slice(halfIndex).join(', ');
  };

  // Clean up polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  const generateImage = async () => {
    // Credits are reserved server-side based on tier, just do a local check
    const tierCost = IMAGE_TIER_CREDITS[imageTier];
    if (balance !== null && balance < tierCost) {
      setInsufficientCreditsInfo({ needed: tierCost, current: balance });
      setShowInsufficientCredits(true);
      return;
    }

    setGenerating(true);
    setError(null);

    // Determine image size param from social format
    const imageSize = PLATFORM_TO_IMAGE_SIZE[socialFormat] || 'landscape_16_9';

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error: fnError } = await supabase.functions.invoke('generate-image', {
        body: {
          prompt,
          styleModifier: selectedStyle?.prompt_modifier || null,
          sourceImageUrl: sourceImage,
          tier: imageTier,
          imageSize,
        },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      // Upload base64 image to storage if it's a data URL
      let imageUrl = data.imageUrl;
      if (data.imageUrl && data.imageUrl.startsWith('data:')) {
        const base64Data = data.imageUrl.split(',')[1];
        const mimeType = data.imageUrl.split(';')[0].split(':')[1];
        const extension = mimeType.split('/')[1] || 'png';
        
        // Convert base64 to blob
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mimeType });

        // Upload to storage
        const fileName = `image-${user.id}-${Date.now()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from('generated-content')
          .upload(fileName, blob, {
            contentType: mimeType,
            upsert: false,
          });

        if (uploadError) {
          console.error('Image upload failed:', uploadError);
          throw new Error('Failed to save image');
        }

        const { data: urlData } = supabase.storage
          .from('generated-content')
          .getPublicUrl(fileName);
        imageUrl = urlData.publicUrl;
      }

      // Create project in database and get the ID for sharing
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .insert([{
          user_id: user.id,
          name: prompt.slice(0, 50),
          prompt,
          content_type: 'image' as const,
          status: 'completed' as const,
          source_image_url: sourceImage,
          style_id: selectedStyle?.id || null,
          result_url: imageUrl,
          thumbnail_url: imageUrl,
          metadata: { socialFormat, imageSize },
        }])
        .select('id')
        .single();

      if (projectError) throw projectError;

      toast.success('Image generated!');
      
      // Show result with share button (don't reset form/redirect)
      setGenerating(false);
      setResult({ url: imageUrl, type: 'image' });
      setSavedProjectId(projectData.id);
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.message || 'Failed to generate image');
      toast.error(err.message || 'Generation error');
      setGenerating(false);
    }
  };

  const generateVideo = async () => {
    // Determine if this should use hybrid composition (long video with stock footage)
    const effectiveDuration = estimatedScriptDuration || videoDuration;
    const isComposition = effectiveDuration > 10;

    if (isComposition) {
      return generateComposition();
    }

    // Check credits first (local check only - edge function handles atomic reservation)
    const hasCredits = await checkCredits(videoProvider as CreditProvider);
    if (!hasCredits) {
      const cost = PROVIDER_COSTS[videoProvider as keyof typeof PROVIDER_COSTS] || 10;
      setInsufficientCreditsInfo({ needed: cost, current: balance ?? 0 });
      setShowInsufficientCredits(true);
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Use script-based duration for script-to-video, otherwise use manual selection
      const durationToUse = videoCategory === 'script-to-video' && estimatedScriptDuration 
        ? estimatedScriptDuration 
        : videoDuration;

      // Auto-switch to Luma if no source image or if source is video/audio (only Luma supports these)
      let effectiveProvider = videoProvider;
      const videoAudioExts = ['.mp4', '.mov', '.webm', '.avi', '.mkv', '.mp3', '.wav', '.m4a', '.ogg', '.flac'];
      const isSourceVideoOrAudio = sourceImage && videoAudioExts.some(ext => sourceImage.toLowerCase().split('?')[0].endsWith(ext));
      
      // If user uploaded a video and extracted a frame, use the frame as source image
      // If source is video/audio but no frame extracted yet, don't send the raw video URL
      const effectiveSourceImage = isSourceVideoOrAudio 
        ? (extractedFrameUrl || null)  // Only use extracted frame, never raw video URL
        : sourceImage;
      
      // Block generation if video uploaded but no frame selected
      if (isSourceVideoOrAudio && !extractedFrameUrl) {
        toast.error('Please select a frame from the video first before generating');
        setGenerating(false);
        return;
      }
      
      // Check if we have ANY source image (single or from multi-image array)
      const hasAnySourceImage = !!(effectiveSourceImage || (sourceImages && sourceImages.length > 0));
      
      if (!hasAnySourceImage && videoProvider !== 'luma' && videoProvider !== 'seedance') {
        effectiveProvider = 'luma';
        setVideoProvider('luma');
        toast.info('Automatically switched to text-to-video mode (no source image required).');
      }

      // Generate TTS audio for script-to-video
      let audioUrl: string | null = null;
      if (videoCategory === 'script-to-video' && prompt.trim()) {
        toast.info('Generating narration audio...');
        try {
          const ttsResponse = await fetch(
            `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
                'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
              },
              body: JSON.stringify({
                text: prompt,
                voiceId: narrationConfig.voiceId,
              }),
            }
          );

          if (!ttsResponse.ok) {
            console.error('TTS generation failed:', ttsResponse.status);
          } else {
            const audioBlob = await ttsResponse.blob();
            
            // Upload audio to Supabase storage
            const audioFileName = `narration-${user.id}-${Date.now()}.mp3`;
            const { data: uploadData, error: uploadError } = await supabase.storage
              .from('generated-content')
              .upload(audioFileName, audioBlob, {
                contentType: 'audio/mpeg',
                upsert: false,
              });

            if (uploadError) {
              console.error('Audio upload failed:', uploadError);
            } else {
              const { data: urlData } = supabase.storage
                .from('generated-content')
                .getPublicUrl(audioFileName);
              audioUrl = urlData.publicUrl;
            }
          }
        } catch (ttsError) {
          console.error('TTS error:', ttsError);
        }
      }

      // For music-to-video: create project immediately, redirect, then generate music + video in background
      if (videoCategory === 'music-to-video' && musicPrompt.trim()) {
        // Create project immediately so user sees it in library
        const { data: projectData, error: projectError } = await supabase
          .from('projects')
          .insert([{
            user_id: user.id,
            name: prompt.slice(0, 50),
            prompt,
            content_type: 'video' as const,
            status: 'processing' as const,
            source_image_url: sourceImage,
            style_id: selectedStyle?.id || null,
            metadata: { videoCategory, musicPrompt, provider: effectiveProvider },
          }])
          .select('id')
          .single();

        if (projectError) throw projectError;
        const projectId = projectData.id;

        toast.success('Generating music & video... Check progress in My Projects.');
        
        // Reset form & redirect immediately
        const savedPrompt = prompt;
        const savedMusicPrompt = musicPrompt;
        const savedSourceImage = sourceImages.length > 0 ? sourceImages[0] : sourceImage;
        const savedSourceImages = [...sourceImages];
        const savedStyleModifier = selectedStyle?.prompt_modifier || null;
        
        setPrompt('');
        setMusicPrompt('');
        setSourceImage(null);
        setSourceImages([]);
        setGenerating(false);
        onGenerationStarted?.();

        // Background: generate music then video
        (async () => {
          let bgAudioUrl: string | null = null;
          try {
            const { data: { session: currentSession } } = await supabase.auth.getSession();
            const musicResponse = await fetch(
              `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-music`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
                  'Authorization': `Bearer ${currentSession?.access_token}`,
                },
                body: JSON.stringify({ prompt: savedMusicPrompt, duration: 30 }),
              }
            );

            if (musicResponse.ok) {
              const musicBlob = await musicResponse.blob();
              const musicFileName = `music-${user.id}-${Date.now()}.mp3`;
              const { error: uploadError } = await supabase.storage
                .from('generated-content')
                .upload(musicFileName, musicBlob, { contentType: 'audio/mpeg', upsert: false });

              if (!uploadError) {
                const { data: urlData } = supabase.storage
                  .from('generated-content')
                  .getPublicUrl(musicFileName);
                bgAudioUrl = urlData.publicUrl;
                toast.success('Music track generated!');
              }
            } else {
              toast.error('Music generation failed, video will be created without audio');
            }
          } catch (musicError) {
            console.error('Music generation error:', musicError);
            toast.error('Music generation failed');
          }

          // Now generate video
          try {
            const { data: videoData, error: videoFnError } = await supabase.functions.invoke('generate-video', {
              body: {
                prompt: savedPrompt,
                styleModifier: savedStyleModifier,
                sourceImageUrl: savedSourceImage,
                sourceImageUrls: savedSourceImages.length > 0 ? savedSourceImages : (savedSourceImage ? [savedSourceImage] : []),
                duration: durationToUse,
                provider: effectiveProvider,
              },
            });

            if (videoFnError || videoData?.error) {
              throw new Error(videoData?.error || videoFnError?.message || 'Video generation failed');
            }

            const actualProvider = videoData.provider || effectiveProvider;
            await supabase.from('projects').update({
              metadata: {
                taskId: videoData.taskId,
                provider: actualProvider,
                videoCategory: 'music-to-video',
                musicPrompt: savedMusicPrompt,
                audioUrl: bgAudioUrl,
              },
            }).eq('id', projectId);
          } catch (videoError: any) {
            console.error('Background video generation error:', videoError);
            await supabase.from('projects').update({
              status: 'failed' as const,
              error_message: videoError.message || 'Video generation failed',
            }).eq('id', projectId);
            toast.error('Video generation failed');
          }
        })();

        return; // Early return - everything else handled in background
      }

      // Generate music audio (non-music-to-video paths won't reach here)
      // Standard video generation flow
      const { data, error: fnError } = await supabase.functions.invoke('generate-video', {
        body: {
          prompt,
          styleModifier: selectedStyle?.prompt_modifier || null,
          sourceImageUrl: sourceImages.length > 0 ? sourceImages[0] : effectiveSourceImage,
          sourceImageUrls: sourceImages.length > 0 ? sourceImages : (effectiveSourceImage ? [effectiveSourceImage] : []),
          duration: durationToUse,
          provider: effectiveProvider,
        },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      // Create project in database with processing status
      const actualProvider = data.provider || effectiveProvider;
      const projectMetadata = JSON.parse(JSON.stringify({
        taskId: data.taskId,
        provider: actualProvider,
        videoCategory,
        ...(videoCategory === 'script-to-video' && {
          narrationConfig: narrationConfig,
          audioUrl: audioUrl,
        }),
      }));

      const { error: projectError } = await supabase
        .from('projects')
        .insert([{
          user_id: user.id,
          name: prompt.slice(0, 50),
          prompt,
          content_type: 'video' as const,
          status: 'processing' as const,
          source_image_url: sourceImage,
          style_id: selectedStyle?.id || null,
          metadata: projectMetadata,
        }]);

      if (projectError) throw projectError;

      toast.success('Video generation started! Redirecting to My Projects...');
      
      // Reset form
      setPrompt('');
      setMusicPrompt('');
      setSourceImage(null);
      setSourceImages([]);
      setUploadedVideoUrl(null);
      setExtractedFrameUrl(null);
      setGenerating(false);
      
      // Redirect to library
      onGenerationStarted?.();
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.message || 'Failed to start video generation');
      toast.error(err.message || 'Generation error');
      setGenerating(false);
    }
  };

  // Hybrid composition for long videos (>10s) using stock footage + Shotstack
  const generateComposition = async () => {
    setGenerating(true);
    setError(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      toast.info('Creating video composition with stock footage...');

      const { data, error: fnError } = await supabase.functions.invoke('compose-video', {
        body: {
          script: prompt,
          title: prompt.slice(0, 50),
          voiceId: narrationConfig.voiceId,
          captionConfig: narrationConfig.captionConfig,
          sourceImageUrl: sourceImages.length > 0 ? sourceImages[0] : (sourceImage || undefined),
          sourceImageUrls: sourceImages.length > 0 ? sourceImages : undefined,
          videoCategory,
          duration: estimatedScriptDuration || videoDuration,
        },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      const compositionId = data.compositionId;
      toast.success(`Composition created (${data.segmentCount} segments). Starting render...`);

      // Create project entry so it appears in the library
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const compositionMetadata = JSON.parse(JSON.stringify({
          compositionId,
          provider: 'shotstack',
          videoCategory,
        }));

        await supabase
          .from('projects')
          .insert([{
            user_id: user.id,
            name: prompt.slice(0, 50),
            prompt,
            content_type: 'video' as const,
            status: 'processing' as const,
            source_image_url: sourceImage,
            metadata: compositionMetadata,
          }]);
      }

      // Trigger Shotstack render
      const { data: renderData, error: renderError } = await supabase.functions.invoke('shotstack-render', {
        body: { compositionId },
      });

      if (renderError) throw renderError;
      if (renderData.error) throw new Error(renderData.error);

      toast.success('Video render started! Check My Projects.');

      // Reset form
      setPrompt('');
      setSourceImage(null);
      setSourceImages([]);
      setGenerating(false);

      // Redirect to library
      onGenerationStarted?.();
    } catch (err: any) {
      console.error('Composition error:', err);
      setError(err.message || 'Failed to create composition');
      toast.error(err.message || 'Composition error');
      setGenerating(false);
    }
  };

  const startVideoPolling = (taskId: string, provider: VideoProvider) => {
    pollingRef.current = setInterval(async () => {
      try {
        const { data, error: fnError } = await supabase.functions.invoke('check-video-status', {
          body: { taskId, provider },
        });

        if (fnError) throw fnError;

        setVideoProgress(data.progress || 0);

        if (data.status === 'SUCCEEDED' && data.videoUrl) {
          clearInterval(pollingRef.current!);
          pollingRef.current = null;
          setVideoTaskId(null);
          setGenerating(false);
          setResult({
            url: data.videoUrl,
            type: 'video',
          });
          toast.success('Video generated successfully!');
        } else if (data.status === 'FAILED') {
          clearInterval(pollingRef.current!);
          pollingRef.current = null;
          setVideoTaskId(null);
          setGenerating(false);
          setError(data.error || 'Video generation failed');
          toast.error(data.error || 'Video generation failed');
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 5000);
  };

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast.error('Please enter a description of what you want to generate');
      return;
    }
    if (videoCategory === 'music-to-video' && !musicPrompt.trim()) {
      toast.error('Please describe the music you want to generate');
      return;
    }

    // Source image is optional for video generation

    if (contentType === 'image') {
      generateImage();
    } else {
      generateVideo();
    }
  };

  const handleRegenerate = () => {
    setResult(null);
    setSavedProjectId(null);
    handleGenerate();
  };

  const handleSaveToFolder = async (folderId: string) => {
    if (!result) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Download the image/video and upload to storage
      const response = await fetch(result.url);
      const blob = await response.blob();
      const ext = result.type === 'video' ? 'mp4' : 'png';
      const fileName = `${user.id}/${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('generated-content')
        .upload(fileName, blob);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('generated-content')
        .getPublicUrl(fileName);

      // Create project record and get the ID
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .insert({
          user_id: user.id,
          folder_id: folderId,
          style_id: selectedStyle?.id || null,
          name: prompt.slice(0, 50),
          prompt,
          content_type: result.type,
          status: 'completed',
          source_image_url: sourceImage,
          result_url: publicUrl,
          thumbnail_url: result.type === 'image' ? publicUrl : null,
        })
        .select('id')
        .single();

      if (projectError) throw projectError;

      // Store the project ID for sharing
      setSavedProjectId(projectData.id);
      toast.success('Projekt zapisany! Możesz teraz go udostępnić.');
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Nie udało się zapisać projektu');
    }
  };

  return (
    <div className="space-y-8">
      <div className="max-w-4xl mx-auto space-y-6">
          {/* Content type selector */}
          <div className="flex gap-3">
            <button
              onClick={() => setContentType('video')}
              className={cn(
                'flex-1 p-4 rounded-2xl border-2 flex items-center justify-center gap-3 transition-all',
                contentType === 'video'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border hover:border-primary/50 text-muted-foreground'
              )}
            >
              <Video className="w-5 h-5" />
              <span className="font-medium">Video</span>
            </button>
            <button
              onClick={() => setContentType('image')}
              className={cn(
                'flex-1 p-4 rounded-2xl border-2 flex items-center justify-center gap-3 transition-all',
                contentType === 'image'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border hover:border-primary/50 text-muted-foreground'
              )}
            >
              <ImageIcon className="w-5 h-5" />
              <span className="font-medium">Image</span>
            </button>
          </div>

          {/* Video Category Selector - for video only */}
          {contentType === 'video' && (
            <>
              <VideoCategorySelector
                selectedCategory={videoCategory}
                onCategoryChange={setVideoCategory}
                onExampleSelect={handleVideoExampleSelect}
                selectedExampleId={selectedExampleId}
              />
              <VideoProviderSelector
                value={videoProvider}
                onChange={setVideoProvider}
                disabled={generating}
              />
            </>
          )}

          {/* Image Category Selector - for image only */}
          {contentType === 'image' && (
            <>
              <SocialFormatSelector
                value={socialFormat}
                onChange={setSocialFormat}
                disabled={generating}
              />
              <ImageCategorySelector
                selectedCategory={imageCategory}
                onCategoryChange={setImageCategory}
                onExampleSelect={handleImageExampleSelect}
                selectedExampleId={selectedExampleId}
              />
              <ImageTierSelector
                value={imageTier}
                onChange={setImageTier}
                disabled={generating}
              />
            </>
          )}

          {/* Script Generator - only for script-to-video, above prompt */}
          {contentType === 'video' && videoCategory === 'script-to-video' && (
            <ScriptGeneratorCompact
              onScriptGenerated={(script) => setPrompt(script)}
              disabled={generating}
            />
          )}

          {/* Text file upload - only for article-to-video */}
          {contentType === 'video' && videoCategory === 'article-to-video' && (
            <div>
              <label className="text-sm font-medium mb-2 block">
                Upload article file
              </label>
              <TextFileUpload
                onTextExtracted={(text) => setPrompt(text)}
                disabled={generating}
              />
              <p className="text-xs text-muted-foreground mt-2">
                Upload a text file to extract content, or type/paste your article below
              </p>
            </div>
          )}

          {/* Music prompt - only for music-to-video */}
          {contentType === 'video' && videoCategory === 'music-to-video' && (
            <div>
              <label className="text-sm font-medium mb-2 block">
                🎵 Describe the music
              </label>
              <Textarea
                value={musicPrompt}
                onChange={e => setMusicPrompt(e.target.value)}
                placeholder="e.g. Energetic EDM beat with deep bass, synth arpeggios, 128 BPM..."
                rows={3}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground mt-1">
                This will be used to generate an AI music track via ElevenLabs
              </p>
            </div>
          )}

          {/* Prompt/Script input */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              {videoCategory === 'script-to-video' 
                ? 'Your script' 
                : videoCategory === 'music-to-video'
                  ? '🎬 Describe the visuals'
                  : 'Describe what you want to generate'}
            </label>
            <Textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder={
                contentType === 'image'
                  ? 'e.g. Portrait of a woman in cyberpunk style, neon lights, rainy city in background...'
                  : videoCategory === 'script-to-video'
                    ? 'Write or generate your script here. This will be converted into a narrated video...'
                    : videoCategory === 'music-to-video'
                      ? 'e.g. Abstract neon shapes pulsing with the beat, dark background, colorful light trails...'
                      : 'e.g. Camera flies over a city at sunset, golden light reflects off skyscrapers...'
              }
              rows={videoCategory === 'script-to-video' ? 6 : 4}
              className="resize-none"
            />
            {videoCategory === 'script-to-video' && prompt.trim() && (
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-muted-foreground">
                  {prompt.trim().split(/\s+/).length} words • ~{estimatedScriptDuration}s narration
                </p>
                <ScriptPreviewPlayer
                  script={prompt}
                  voiceId={narrationConfig.voiceId}
                  disabled={generating}
                />
              </div>
            )}
          </div>

          {/* Source file upload - varies by content type */}
          {!(contentType === 'video' && videoCategory === 'article-to-video') && (
          <div>
            <label className="text-sm font-medium mb-2 block">
              {contentType === 'video' && videoCategory === 'audio-video-to-video'
                ? 'Source file (audio/video)'
                : contentType === 'video'
                  ? 'Reference images (optional)'
                  : 'Source image (optional)'}
            </label>
            {contentType === 'video' && videoCategory !== 'audio-video-to-video' ? (
              <>
                <MultiImageUpload
                  images={sourceImages}
                  onImagesChange={setSourceImages}
                  maxImages={6}
                  disabled={generating}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Add up to 6 reference images. First image is used as the main source for AI generation, others provide visual context.
                </p>
              </>
            ) : (
              <>
                <ImageUpload
                  currentImage={sourceImage}
                  onUpload={(url) => {
                    setSourceImage(url);
                    // If it's a video file, store URL for frame extraction
                    const isVideo = url.match(/\.(mp4|mov|webm|avi|mkv)(\?|$)/i);
                    if (isVideo && contentType === 'video' && videoCategory === 'audio-video-to-video') {
                      setUploadedVideoUrl(url);
                      setExtractedFrameUrl(null);
                    } else {
                      setUploadedVideoUrl(null);
                    }
                  }}
                  onRemove={() => {
                    setSourceImage(null);
                    setUploadedVideoUrl(null);
                    setExtractedFrameUrl(null);
                  }}
                  {...(contentType === 'video' && videoCategory === 'audio-video-to-video' ? {
                    accept: 'audio/*,video/*',
                    label: 'Drag audio or video file',
                    sublabel: 'MP3, WAV, MP4, MOV up to 50MB',
                    maxSizeMB: 50,
                    successMessage: 'File uploaded',
                  } : {})}
                />
                {/* Frame extractor for video files in audio-video-to-video */}
                {uploadedVideoUrl && contentType === 'video' && videoCategory === 'audio-video-to-video' && (
                  <div className="mt-3">
                    <VideoFrameExtractor
                      videoUrl={uploadedVideoUrl}
                      multiSelect
                      onFrameSelected={(frameUrl) => setExtractedFrameUrl(frameUrl)}
                      onFramesSelected={(frameUrls) => {
                        setSourceImages(frameUrls);
                        if (frameUrls.length > 0) {
                          setExtractedFrameUrl(frameUrls[0]);
                        }
                      }}
                      disabled={generating}
                    />
                    {extractedFrameUrl && (
                      <div className="mt-2 text-xs text-green-500 flex items-center gap-1">
                        ✓ {sourceImages.length > 1 
                          ? `${sourceImages.length} frames selected — will be distributed across segments`
                          : 'Frame selected — this will be used as source for video generation'}
                      </div>
                    )}
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {contentType === 'image'
                    ? 'Upload an image to edit or use as inspiration'
                    : 'Upload an audio or video file as source'}
                </p>
              </>
            )}
          </div>
          )}

          {/* Style selector - moved below narration for script-to-video */}
          {!(contentType === 'video' && videoCategory === 'script-to-video') && (
            <div>
              <label className="text-sm font-medium mb-2 block">
                {t('styleSelector.chooseStyle')}
              </label>
              <StyleSelector
                selectedStyleId={selectedStyle?.id || null}
                onSelect={setSelectedStyle}
              />
            </div>
          )}


          {/* Video Duration Selector - for video only */}
          {contentType === 'video' && (
            <VideoDurationSelector
              value={estimatedScriptDuration || videoDuration}
              onChange={setVideoDuration}
              disabled={generating}
              maxDuration={180}
              scriptBasedDuration={videoCategory === 'script-to-video' ? estimatedScriptDuration : null}
              isHybridMode={videoCategory === 'script-to-video'}
            />
          )}

          {/* Narration Settings - only for script-to-video */}
          {contentType === 'video' && videoCategory === 'script-to-video' && (
            <NarrationSettings
              config={narrationConfig}
              onChange={setNarrationConfig}
            />
          )}

          {/* Style selector at bottom for script-to-video */}
          {contentType === 'video' && videoCategory === 'script-to-video' && (
            <div>
              <label className="text-sm font-medium mb-2 block">
                {t('styleSelector.chooseStyle')}
              </label>
              <StyleSelector
                selectedStyleId={selectedStyle?.id || null}
                onSelect={setSelectedStyle}
              />
            </div>
          )}

          <Button
            onClick={handleGenerate}
            disabled={generating || !prompt.trim()}
            className="w-full h-14 text-lg bg-gradient-to-r from-primary via-accent to-secondary hover:opacity-90 text-primary-foreground font-semibold"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                {videoTaskId ? `Generating video... ${videoProgress}%` : 'Generating...'}
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generate {contentType === 'image' ? 'image' : 'video'}
                <span className="ml-2 text-sm opacity-80 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" />
                  {contentType === 'image' ? IMAGE_TIER_CREDITS[imageTier] : PROVIDER_COSTS[videoProvider]}
                </span>
              </>
            )}
          </Button>
      </div>

      {/* Result display for images */}
      {result && result.type === 'image' && (
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-border/50 bg-card">
            <img
              src={result.url}
              alt="Generated image"
              className="w-full object-contain max-h-[70vh]"
            />
            {socialFormat !== 'default' && (() => {
              const fmt = SOCIAL_FORMATS.find(f => f.id === socialFormat);
              return fmt ? (
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1.5">
                  <fmt.icon className={`w-3.5 h-3.5 ${fmt.iconColor}`} />
                  <span className="text-xs text-white font-medium">{fmt.label}</span>
                  <span className="text-xs text-white/60">· {fmt.ratio}</span>
                </div>
              ) : null;
            })()}
          </div>
          <ResultActions
            resultUrl={result.url}
            contentType="image"
            onRegenerate={handleRegenerate}
            onSaveToFolder={() => setShowFolderSelector(true)}
            onMagicEraser={() => setShowMagicEraser(true)}
            isRegenerating={generating}
            projectId={savedProjectId || undefined}
            projectName={prompt.slice(0, 50)}
            thumbnailUrl={result.url}
            defaultPlatform={socialFormat !== 'default' ? socialFormat : undefined}
          />
        </div>
      )}

      {/* Folder selector modal */}
      <FolderSelector
        isOpen={showFolderSelector}
        onClose={() => setShowFolderSelector(false)}
        onSelect={handleSaveToFolder}
      />

      {/* Magic Eraser modal */}
      <AnimatePresence>
        {showMagicEraser && result?.type === 'image' && (
          <MagicEraser
            imageUrl={result.url}
            onComplete={(newImageUrl) => {
              setResult({ url: newImageUrl, type: 'image' });
              setShowMagicEraser(false);
            }}
            onCancel={() => setShowMagicEraser(false)}
          />
        )}
    </AnimatePresence>

      <InsufficientCreditsDialog
        open={showInsufficientCredits}
        onOpenChange={setShowInsufficientCredits}
        creditsNeeded={insufficientCreditsInfo.needed}
        currentBalance={insufficientCreditsInfo.current}
      />
    </div>
  );
};