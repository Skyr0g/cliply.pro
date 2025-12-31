import { useState, useEffect, useRef } from 'react';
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
import { NarrationPanel } from './NarrationPanel';
import { CaptionConfig } from './CaptionSettings';
import { 
  Image as ImageIcon, 
  Video, 
  Sparkles, 
  Loader2,
  AlertCircle,
  Play,
  Mic2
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

export const StudioCreator = () => {
  const [contentType, setContentType] = useState<ContentType>('video');
  const [prompt, setPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<Style | null>(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [videoTaskId, setVideoTaskId] = useState<string | null>(null);
  const [videoProgress, setVideoProgress] = useState(0);
  const [showFolderSelector, setShowFolderSelector] = useState(false);
  const [narrationAudio, setNarrationAudio] = useState<string | null>(null);
  const [narrationScript, setNarrationScript] = useState<string>('');
  const [captionConfig, setCaptionConfig] = useState<CaptionConfig | null>(null);
  
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Clean up polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  const generateImage = async () => {
    setGenerating(true);
    setError(null);

    try {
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
      toast.success('Obraz został wygenerowany!');
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.message || 'Nie udało się wygenerować obrazu');
      toast.error(err.message || 'Błąd generowania');
    } finally {
      setGenerating(false);
    }
  };

  const generateVideo = async () => {
    setGenerating(true);
    setError(null);
    setVideoProgress(0);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('generate-video', {
        body: {
          prompt,
          styleModifier: selectedStyle?.prompt_modifier || null,
          sourceImageUrl: sourceImage,
          duration: 5,
        },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      setVideoTaskId(data.taskId);
      toast.info('Generowanie wideo rozpoczęte...');
      
      // Start polling for status
      startVideoPolling(data.taskId);
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.message || 'Nie udało się rozpocząć generowania wideo');
      toast.error(err.message || 'Błąd generowania');
      setGenerating(false);
    }
  };

  const startVideoPolling = (taskId: string) => {
    pollingRef.current = setInterval(async () => {
      try {
        const { data, error: fnError } = await supabase.functions.invoke('check-video-status', {
          body: { taskId },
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
          toast.success('Wideo zostało wygenerowane!');
        } else if (data.status === 'FAILED') {
          clearInterval(pollingRef.current!);
          pollingRef.current = null;
          setVideoTaskId(null);
          setGenerating(false);
          setError(data.error || 'Generowanie wideo nie powiodło się');
          toast.error('Błąd generowania wideo');
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    }, 5000);
  };

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast.error('Wprowadź opis tego, co chcesz wygenerować');
      return;
    }

    if (contentType === 'image') {
      generateImage();
    } else {
      generateVideo();
    }
  };

  const handleRegenerate = () => {
    setResult(null);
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

      // Create project record
      const { error: projectError } = await supabase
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
        });

      if (projectError) throw projectError;

      toast.success('Projekt został zapisany');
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
          <span className="font-medium">Wideo</span>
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
          <span className="font-medium">Obraz</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left column - inputs */}
        <div className="space-y-6">
          {/* Prompt input */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Opisz, co chcesz wygenerować
            </label>
            <Textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder={
                contentType === 'image'
                  ? 'np. Portret kobiety w stylu cyberpunk, neonowe światła, deszczowe miasto w tle...'
                  : 'np. Kamera leci nad miastem o zachodzie słońca, złote światło odbija się od wieżowców...'
              }
              rows={4}
              className="resize-none"
            />
          </div>

          {/* Source image upload (optional) */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Obraz źródłowy (opcjonalnie)
            </label>
            <ImageUpload
              currentImage={sourceImage}
              onUpload={setSourceImage}
              onRemove={() => setSourceImage(null)}
            />
            <p className="text-xs text-muted-foreground mt-2">
              {contentType === 'image'
                ? 'Prześlij obraz do edycji lub jako inspirację'
                : 'Prześlij obraz, który zostanie animowany'}
            </p>
          </div>

          {/* Style selector */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Wybierz styl
            </label>
            <StyleSelector
              selectedStyleId={selectedStyle?.id || null}
              onSelect={setSelectedStyle}
            />
          </div>

          {/* Narration Panel - for video only */}
          {contentType === 'video' && (
            <NarrationPanel
              onAudioGenerated={(audioUrl, script, config) => {
                setNarrationAudio(audioUrl);
                setNarrationScript(script);
                setCaptionConfig(config);
              }}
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
                {videoTaskId ? `Generowanie wideo... ${videoProgress}%` : 'Generowanie...'}
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generuj {contentType === 'image' ? 'obraz' : 'wideo'}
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
                    Spróbuj ponownie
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
                  ) : narrationAudio ? (
                    <VideoWithNarration
                      videoSrc={result.url}
                      audioSrc={narrationAudio}
                      script={narrationScript}
                      captionConfig={captionConfig}
                      className="w-full h-full"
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
                  <p className="font-medium">Generowanie...</p>
                  {videoTaskId && (
                    <div className="mt-4 w-48 mx-auto">
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                          style={{ width: `${videoProgress}%` }}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">
                        {videoProgress}% ukończono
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
                    Tutaj pojawi się wygenerowana treść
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
                isRegenerating={generating}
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
    </div>
  );
};
