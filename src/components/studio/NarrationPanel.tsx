import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ScriptGenerator } from './ScriptGenerator';
import { VoiceSelector } from './VoiceSelector';
import { CaptionSettings, CaptionConfig } from './CaptionSettings';
import { 
  Loader2, 
  Play, 
  Pause,
  Download,
  Volume2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface NarrationPanelProps {
  onAudioGenerated?: (audioUrl: string, script: string, captionConfig: CaptionConfig) => void;
}

export const NarrationPanel = ({ onAudioGenerated }: NarrationPanelProps) => {
  const [script, setScript] = useState('');
  const [selectedVoiceId, setSelectedVoiceId] = useState<string | null>('EXAVITQu4vr4xnSDxMaL');
  const [captionConfig, setCaptionConfig] = useState<CaptionConfig>({
    enabled: true,
    style: 'bold',
    position: 'bottom',
    fontSize: 24,
    color: '#FFFFFF',
    backgroundColor: 'transparent',
  });
  
  const [generatingAudio, setGeneratingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    script: true,
    voice: true,
    captions: true,
  });
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const generateAudio = async () => {
    if (!script.trim()) {
      toast.error('Najpierw wygeneruj lub wpisz skrypt');
      return;
    }

    if (!selectedVoiceId) {
      toast.error('Wybierz głos narratora');
      return;
    }

    setGeneratingAudio(true);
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
            text: script,
            voiceId: selectedVoiceId,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || 'Failed to generate audio');
      }

      const audioBlob = await response.blob();
      const url = URL.createObjectURL(audioBlob);
      
      // Clean up previous audio
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      
      setAudioUrl(url);
      onAudioGenerated?.(url, script, captionConfig);
      toast.success('Narracja wygenerowana!');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Błąd generowania narracji';
      toast.error(message);
    } finally {
      setGeneratingAudio(false);
    }
  };

  const togglePlayback = () => {
    if (!audioRef.current || !audioUrl) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const downloadAudio = () => {
    if (!audioUrl) return;
    
    const link = document.createElement('a');
    link.href = audioUrl;
    link.download = 'narration.mp3';
    link.click();
  };

  const SectionHeader = ({ 
    title, 
    section, 
    icon 
  }: { 
    title: string; 
    section: keyof typeof expandedSections;
    icon: React.ReactNode;
  }) => (
    <button
      onClick={() => toggleSection(section)}
      className="w-full flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
    >
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-medium">{title}</span>
      </div>
      {expandedSections[section] ? (
        <ChevronUp className="w-4 h-4 text-muted-foreground" />
      ) : (
        <ChevronDown className="w-4 h-4 text-muted-foreground" />
      )}
    </button>
  );

  return (
    <div className="space-y-4">
      {/* Script Section */}
      <div className="rounded-2xl border border-border bg-card/50 overflow-hidden">
        <AnimatePresence initial={false}>
          {expandedSections.script && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-4"
            >
              <ScriptGenerator script={script} onScriptChange={setScript} />
            </motion.div>
          )}
        </AnimatePresence>
        {!expandedSections.script && (
          <SectionHeader 
            title="Generator skryptu" 
            section="script"
            icon={<span className="text-primary">📝</span>}
          />
        )}
      </div>

      {/* Voice Section */}
      <div className="rounded-2xl border border-border bg-card/50 overflow-hidden">
        <AnimatePresence initial={false}>
          {expandedSections.voice && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-4"
            >
              <VoiceSelector 
                selectedVoiceId={selectedVoiceId} 
                onSelect={setSelectedVoiceId} 
              />
            </motion.div>
          )}
        </AnimatePresence>
        {!expandedSections.voice && (
          <SectionHeader 
            title="Narrator AI" 
            section="voice"
            icon={<span className="text-accent">🎙️</span>}
          />
        )}
      </div>

      {/* Captions Section */}
      <div className="rounded-2xl border border-border bg-card/50 overflow-hidden">
        <AnimatePresence initial={false}>
          {expandedSections.captions && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-4"
            >
              <CaptionSettings config={captionConfig} onChange={setCaptionConfig} />
            </motion.div>
          )}
        </AnimatePresence>
        {!expandedSections.captions && (
          <SectionHeader 
            title="Napisy" 
            section="captions"
            icon={<span className="text-secondary">💬</span>}
          />
        )}
      </div>

      {/* Generate Audio Button */}
      <Button
        onClick={generateAudio}
        disabled={generatingAudio || !script.trim() || !selectedVoiceId}
        className="w-full h-12 bg-gradient-to-r from-accent via-primary to-secondary hover:opacity-90"
      >
        {generatingAudio ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Generowanie narracji...
          </>
        ) : (
          <>
            <Volume2 className="w-5 h-5 mr-2" />
            Wygeneruj narrację
          </>
        )}
      </Button>

      {/* Audio Player */}
      <AnimatePresence>
        {audioUrl && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-primary/30 bg-primary/5 p-4"
          >
            <audio
              ref={audioRef}
              src={audioUrl}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={togglePlayback}
                  className="w-10 h-10 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 ml-0.5" />
                  )}
                </Button>
                <div>
                  <p className="font-medium text-sm">Narracja gotowa</p>
                  <p className="text-xs text-muted-foreground">
                    {script.split(/\s+/).filter(w => w.length > 0).length} słów
                  </p>
                </div>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={downloadAudio}
              >
                <Download className="w-4 h-4 mr-2" />
                Pobierz MP3
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
