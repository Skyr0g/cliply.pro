import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { 
  Mic2, 
  Play, 
  Pause,
  Loader2,
  Volume2
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Voice {
  id: string;
  name: string;
  category: string;
  labels: Record<string, string>;
  previewUrl?: string;
  description?: string;
}

interface VoiceSelectorProps {
  selectedVoiceId: string | null;
  onSelect: (voiceId: string) => void;
}

// Popular ElevenLabs voices with Polish language support
const POPULAR_VOICES = [
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Sarah', gender: 'female', accent: 'american' },
  { id: 'JBFqnCBsd6RMkjVDRZzb', name: 'George', gender: 'male', accent: 'british' },
  { id: 'onwK4e9ZLuTAKqWW03F9', name: 'Daniel', gender: 'male', accent: 'british' },
  { id: 'pFZP5JQG7iQjIQuC4Bku', name: 'Lily', gender: 'female', accent: 'british' },
  { id: 'cgSgspJ2msm6clMCkdW9', name: 'Jessica', gender: 'female', accent: 'american' },
  { id: 'cjVigY5qzO86Huf0OWal', name: 'Eric', gender: 'male', accent: 'american' },
];

export const VoiceSelector = ({ selectedVoiceId, onSelect }: VoiceSelectorProps) => {
  const [voices, setVoices] = useState<Voice[]>([]);
  const [loading, setLoading] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState<string | null>(null);
  const [generatingPreview, setGeneratingPreview] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Start with popular voices for fast load
    setVoices(POPULAR_VOICES.map(v => ({
      id: v.id,
      name: v.name,
      category: 'premade',
      labels: { gender: v.gender, accent: v.accent },
    })));
    
    // Optionally fetch full list
    fetchVoices();
  }, []);

  const fetchVoices = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('elevenlabs-voices');
      if (error) throw error;
      if (data.voices && data.voices.length > 0) {
        setVoices(data.voices);
      }
    } catch (err) {
      console.error('Failed to fetch voices:', err);
      // Keep using popular voices fallback
    } finally {
      setLoading(false);
    }
  };

  const playPreview = async (voiceId: string) => {
    if (previewPlaying === voiceId) {
      audioRef.current?.pause();
      setPreviewPlaying(null);
      return;
    }

    setGeneratingPreview(voiceId);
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
          body: JSON.stringify({
            text: 'Hello! I am your narrator. Together we will create amazing videos.',
            voiceId,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to generate preview');
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      
      audio.onended = () => {
        setPreviewPlaying(null);
        URL.revokeObjectURL(audioUrl);
      };
      
      audio.play();
      setPreviewPlaying(voiceId);
    } catch (err) {
      toast.error('Failed to play preview');
    } finally {
      setGeneratingPreview(null);
    }
  };

  const selectedVoice = voices.find(v => v.id === selectedVoiceId);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
          <Mic2 className="w-4 h-4 text-accent" />
        </div>
        <h3 className="font-semibold">AI Narrator</h3>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block text-muted-foreground">
          Select Voice
        </label>
        <Select 
          value={selectedVoiceId || ''} 
          onValueChange={onSelect}
        >
          <SelectTrigger className="bg-muted/50">
            <SelectValue placeholder="Choose a narrator...">
              {selectedVoice && (
                <span className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4" />
                  {selectedVoice.name}
                </span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {loading && (
              <div className="p-2 text-center text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              </div>
            )}
            {voices.map(voice => (
              <SelectItem key={voice.id} value={voice.id}>
                <div className="flex items-center justify-between w-full">
                  <span>{voice.name}</span>
                  {voice.labels?.gender && (
                    <span className="text-xs text-muted-foreground ml-2">
                      {voice.labels.gender === 'male' ? '♂' : '♀'}
                    </span>
                  )}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Voice preview */}
      {selectedVoiceId && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => playPreview(selectedVoiceId)}
          disabled={generatingPreview === selectedVoiceId}
          className="w-full"
        >
          {generatingPreview === selectedVoiceId ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : previewPlaying === selectedVoiceId ? (
            <>
              <Pause className="w-4 h-4 mr-2" />
              Stop preview
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-2" />
              Listen to voice
            </>
          )}
        </Button>
      )}

      {/* Voice info */}
      {selectedVoice && (
        <div className="text-xs text-muted-foreground">
          {selectedVoice.labels?.accent && (
            <span className="capitalize">{selectedVoice.labels.accent}</span>
          )}
          {selectedVoice.labels?.gender && selectedVoice.labels?.accent && ' • '}
          {selectedVoice.labels?.gender && (
            <span>{selectedVoice.labels.gender === 'male' ? 'Male' : 'Female'}</span>
          )}
        </div>
      )}
    </div>
  );
};