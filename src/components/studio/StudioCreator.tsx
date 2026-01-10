import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ImageUpload } from './ImageUpload';
import { StyleSelector } from './StyleSelector';
import { ResultActions } from './ResultActions';
import { FolderSelector } from './FolderSelector';
import { VideoPlayer } from './VideoPlayer';
import { VideoWithNarration } from './VideoWithNarration';
import { NarrationSettings, NarrationConfig } from './NarrationSettings';
import { ScriptGeneratorCompact } from './ScriptGeneratorCompact';
import { CaptionConfig } from './CaptionSettings';
import { VideoProviderSelector, VideoProvider } from './VideoProviderSelector';
import { VideoCategorySelector, VideoCategory, CategoryExample } from './VideoCategorySelector';
import { ImageCategorySelector, ImageCategory, CategoryImageExample } from './ImageCategorySelector';
import { VideoDurationSelector } from './VideoDurationSelector';
import { MagicEraser } from './MagicEraser';
import { useCredits, CreditProvider } from '@/hooks/useCredits';
import { PROVIDER_COSTS } from './CreditsDisplay';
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
}

export const StudioCreator = ({ onGenerationStarted }: StudioCreatorProps) => {
  const [contentType, setContentType] = useState<ContentType>('video');
  const [videoCategory, setVideoCategory] = useState<VideoCategory | null>('prompt-to-video');
  const [imageCategory, setImageCategory] = useState<ImageCategory | null>(null);
  const [prompt, setPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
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
  const [videoProvider, setVideoProvider] = useState<VideoProvider>('runway');
  const [activeProvider, setActiveProvider] = useState<VideoProvider>('runway');
  const [showMagicEraser, setShowMagicEraser] = useState(false);
  const [videoDuration, setVideoDuration] = useState(10);

  // Estimate script duration based on word count (~150 words per minute for narration)
  const estimatedScriptDuration = useMemo(() => {
    if (videoCategory !== 'script-to-video' || !prompt.trim()) return null;
    const wordCount = prompt.trim().split(/\s+/).length;
    const wordsPerMinute = 150;
    const seconds = Math.ceil((wordCount / wordsPerMinute) * 60);
    // Clamp between 5 and 180 seconds
    return Math.max(5, Math.min(180, seconds));
  }, [videoCategory, prompt]);
  
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const { checkCredits, deductCredits } = useCredits();

  const handleVideoExampleSelect = (example: CategoryExample) => {
    if (example.prompt) {
      setPrompt(example.prompt);
    }
    if (example.script) {
      setPrompt(example.script);
    }
    toast.success(`Example "${example.title}" loaded`);
  };

  const handleImageExampleSelect = (example: CategoryImageExample) => {
    if (example.prompt) {
      setPrompt(example.prompt);
    }
    toast.success(`Example "${example.title}" loaded`);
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
    // Check credits first
    const hasCredits = await checkCredits('image');
    if (!hasCredits) return;

    setGenerating(true);
    setError(null);

    try {
      // Deduct credits before generation
      const deducted = await deductCredits('image');
      if (!deducted) {
        setGenerating(false);
        return;
      }

      const { data, error: fnError } = await supabase.functions.invoke('generate-image', {
        body: {
          prompt,
          styleModifier: selectedStyle?.prompt_modifier || null,
          sourceImageUrl: sourceImage,
        },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      setResult({
        url: data.imageUrl,
        type: 'image',
      });
      toast.success('Image generated successfully!');
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.message || 'Failed to generate image');
      toast.error(err.message || 'Generation error');
    } finally {
      setGenerating(false);
    }
  };

  const generateVideo = async () => {
    // Check credits first
    const hasCredits = await checkCredits(videoProvider as CreditProvider);
    if (!hasCredits) return;

    setGenerating(true);
    setError(null);

    try {
      // Deduct credits before generation
      const deducted = await deductCredits(videoProvider as CreditProvider);
      if (!deducted) {
        setGenerating(false);
        return;
      }

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Use script-based duration for script-to-video, otherwise use manual selection
      const durationToUse = videoCategory === 'script-to-video' && estimatedScriptDuration 
        ? estimatedScriptDuration 
        : videoDuration;

      // Auto-switch to Luma if no source image (only Luma supports text-to-video)
      let effectiveProvider = videoProvider;
      if (!sourceImage && videoProvider !== 'luma') {
        effectiveProvider = 'luma';
        setVideoProvider('luma');
        toast.info('Automatycznie wybrano Luma (tylko Luma obsługuje generowanie wideo bez obrazu)');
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
          // Continue without audio - don't block video generation
        }
      }

      // Start video generation
      const { data, error: fnError } = await supabase.functions.invoke('generate-video', {
        body: {
          prompt,
          styleModifier: selectedStyle?.prompt_modifier || null,
          sourceImageUrl: sourceImage,
          duration: durationToUse,
          provider: effectiveProvider,
        },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      // Create project in database with processing status
      const projectMetadata = JSON.parse(JSON.stringify({
        taskId: data.taskId,
        provider: effectiveProvider,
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

      toast.success('Video generation started! Redirecting to library...');
      
      // Reset form
      setPrompt('');
      setSourceImage(null);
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

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left column - inputs */}
        <div className="space-y-6">
          {/* Video Category Selector - for video only */}
          {contentType === 'video' && (
            <VideoCategorySelector
              selectedCategory={videoCategory}
              onCategoryChange={setVideoCategory}
              onExampleSelect={handleVideoExampleSelect}
            />
          )}

          {/* Image Category Selector - for image only */}
          {contentType === 'image' && (
            <ImageCategorySelector
              selectedCategory={imageCategory}
              onCategoryChange={setImageCategory}
              onExampleSelect={handleImageExampleSelect}
            />
          )}

          {/* Script Generator - only for script-to-video, above prompt */}
          {contentType === 'video' && videoCategory === 'script-to-video' && (
            <ScriptGeneratorCompact
              onScriptGenerated={(script) => setPrompt(script)}
              disabled={generating}
            />
          )}

          {/* Prompt/Script input */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              {videoCategory === 'script-to-video' 
                ? 'Your script' 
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
                      ? 'Describe the visual style you want to create for your music...'
                      : 'e.g. Camera flies over a city at sunset, golden light reflects off skyscrapers...'
              }
              rows={videoCategory === 'script-to-video' ? 6 : 4}
              className="resize-none"
            />
            {videoCategory === 'script-to-video' && prompt.trim() && (
              <p className="text-xs text-muted-foreground mt-2">
                {prompt.trim().split(/\s+/).length} words • ~{estimatedScriptDuration}s narration
              </p>
            )}
          </div>

          {/* Source image upload (optional) */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Source image (optional)
            </label>
            <ImageUpload
              currentImage={sourceImage}
              onUpload={setSourceImage}
              onRemove={() => setSourceImage(null)}
            />
            <p className="text-xs text-muted-foreground mt-2">
              {contentType === 'image'
                ? 'Upload an image to edit or use as inspiration'
                : 'Upload an image to be animated'}
            </p>
          </div>

          {/* Style selector */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Choose a style
            </label>
            <StyleSelector
              selectedStyleId={selectedStyle?.id || null}
              onSelect={setSelectedStyle}
            />
          </div>

          {/* Video Provider Selector - for video only */}
          {contentType === 'video' && (
            <VideoProviderSelector
              value={videoProvider}
              onChange={setVideoProvider}
              disabled={generating}
            />
          )}

          {/* Video Duration Selector - for video only, except script-to-video */}
          {contentType === 'video' && videoCategory !== 'script-to-video' && (
            <VideoDurationSelector
              value={videoDuration}
              onChange={setVideoDuration}
              disabled={generating}
              maxDuration={180}
            />
          )}

          {/* Narration Settings - only for script-to-video */}
          {contentType === 'video' && videoCategory === 'script-to-video' && (
            <NarrationSettings
              config={narrationConfig}
              onChange={setNarrationConfig}
            />
          )}

          {/* Generate button */}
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
                  {contentType === 'image' ? PROVIDER_COSTS.image : PROVIDER_COSTS[videoProvider]}
                </span>
              </>
            )}
          </Button>
        </div>

        {/* Right column - result preview */}
        <div className="lg:sticky lg:top-24">
          <div className="aspect-square rounded-2xl border-2 border-dashed border-border bg-card/50 flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              {error ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="text-center p-8"
                >
                  <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
                  <p className="text-destructive font-medium">{error}</p>
                  <Button
                    variant="outline"
                    onClick={() => setError(null)}
                    className="mt-4"
                  >
                    Try again
                  </Button>
                </motion.div>
              ) : result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="w-full h-full relative"
                >
                  {result.type === 'image' ? (
                    <img
                      src={result.url}
                      alt="Generated"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <VideoPlayer
                      src={result.url}
                      className="w-full h-full"
                      autoPlay
                      loop
                      controls
                    />
                  )}
                </motion.div>
              ) : generating ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4 mx-auto animate-pulse">
                    {contentType === 'image' ? (
                      <ImageIcon className="w-8 h-8 text-primary-foreground" />
                    ) : (
                      <Play className="w-8 h-8 text-primary-foreground" />
                    )}
                  </div>
                  <p className="font-medium">Generating...</p>
                  {videoTaskId && (
                    <div className="mt-4 w-48 mx-auto">
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                          style={{ width: `${videoProgress}%` }}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">
                        {videoProgress}% complete
                      </p>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center p-8"
                >
                  <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4 mx-auto">
                    {contentType === 'image' ? (
                      <ImageIcon className="w-8 h-8 text-muted-foreground" />
                    ) : (
                      <Video className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>
                  <p className="text-muted-foreground">
                    Generated content will appear here
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Result actions */}
          {result && !generating && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4"
            >
              <ResultActions
                resultUrl={result.url}
                contentType={result.type}
                onRegenerate={handleRegenerate}
                onSaveToFolder={() => setShowFolderSelector(true)}
                onMagicEraser={result.type === 'image' ? () => setShowMagicEraser(true) : undefined}
                isRegenerating={generating}
                projectId={savedProjectId || undefined}
                projectName={prompt.slice(0, 50) || 'Nowy projekt'}
                thumbnailUrl={result.url}
              />
            </motion.div>
          )}
        </div>
      </div>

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
    </div>
  );
};