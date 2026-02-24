import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause, Loader2, Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ScriptPreviewPlayerProps {
  script: string;
  voiceId: string | null;
  disabled?: boolean;
}

export const ScriptPreviewPlayer = ({ script, voiceId, disabled }: ScriptPreviewPlayerProps) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  const cleanup = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setPlaying(false);
  }, []);

  const handlePlay = useCallback(async () => {
    if (playing) {
      cleanup();
      return;
    }

    if (!script.trim() || !voiceId) return;

    setLoading(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ text: script, voiceId }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to generate preview');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      urlRef.current = url;

      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        cleanup();
      };
      audio.onerror = () => {
        cleanup();
      };
      await audio.play();
      setPlaying(true);
    } catch (err) {
      console.error('Preview TTS error:', err);
      cleanup();
    } finally {
      setLoading(false);
    }
  }, [script, voiceId, playing, cleanup]);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handlePlay}
      disabled={disabled || loading || !script.trim() || !voiceId}
      className="gap-2"
    >
      {loading ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          {t('studio.generatingNarration')}
        </>
      ) : playing ? (
        <>
          <Pause className="w-3.5 h-3.5" />
          {t('studio.stopNarration')}
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5" />
          {t('studio.previewNarration')}
        </>
      )}
    </Button>
  );
};
