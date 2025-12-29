import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { 
  Wand2, 
  Loader2, 
  Copy, 
  Check,
  FileText,
  Clock
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ScriptGeneratorProps {
  script: string;
  onScriptChange: (script: string) => void;
}

const TONES = [
  { value: 'professional', label: 'Profesjonalny' },
  { value: 'casual', label: 'Swobodny' },
  { value: 'energetic', label: 'Energiczny' },
  { value: 'educational', label: 'Edukacyjny' },
  { value: 'inspiring', label: 'Inspirujący' },
  { value: 'humorous', label: 'Humorystyczny' },
];

export const ScriptGenerator = ({ script, onScriptChange }: ScriptGeneratorProps) => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('professional');
  const [duration, setDuration] = useState([30]);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [estimatedDuration, setEstimatedDuration] = useState(0);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error('Wprowadź temat skryptu');
      return;
    }

    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-script', {
        body: {
          topic,
          tone,
          duration: duration[0],
          language: 'pl',
        },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      onScriptChange(data.script);
      setWordCount(data.wordCount);
      setEstimatedDuration(data.estimatedDuration);
      toast.success('Skrypt wygenerowany!');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Błąd generowania skryptu';
      toast.error(message);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!script) return;
    await navigator.clipboard.writeText(script);
    setCopied(true);
    toast.success('Skopiowano do schowka');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleScriptEdit = (value: string) => {
    onScriptChange(value);
    const words = value.split(/\s+/).filter(w => w.length > 0).length;
    setWordCount(words);
    setEstimatedDuration(Math.round((words / 150) * 60));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
          <FileText className="w-4 h-4 text-primary" />
        </div>
        <h3 className="font-semibold">Generator skryptu AI</h3>
      </div>

      {/* Topic input */}
      <div>
        <label className="text-sm font-medium mb-2 block text-muted-foreground">
          Temat wideo
        </label>
        <Input
          value={topic}
          onChange={e => setTopic(e.target.value)}
          placeholder="np. 5 trików produktywności, które zmienią Twoje życie"
          className="bg-muted/50"
        />
      </div>

      {/* Tone and Duration */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium mb-2 block text-muted-foreground">
            Ton
          </label>
          <Select value={tone} onValueChange={setTone}>
            <SelectTrigger className="bg-muted/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TONES.map(t => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block text-muted-foreground">
            Długość: {duration[0]}s
          </label>
          <Slider
            value={duration}
            onValueChange={setDuration}
            min={15}
            max={120}
            step={5}
            className="mt-3"
          />
        </div>
      </div>

      {/* Generate button */}
      <Button
        onClick={handleGenerate}
        disabled={generating || !topic.trim()}
        className="w-full"
        variant="outline"
      >
        {generating ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Generowanie...
          </>
        ) : (
          <>
            <Wand2 className="w-4 h-4 mr-2" />
            Wygeneruj skrypt
          </>
        )}
      </Button>

      {/* Script editor */}
      <div className="relative">
        <label className="text-sm font-medium mb-2 block text-muted-foreground">
          Skrypt do narracji
        </label>
        <Textarea
          value={script}
          onChange={e => handleScriptEdit(e.target.value)}
          placeholder="Tutaj pojawi się wygenerowany skrypt lub wpisz własny..."
          rows={6}
          className="resize-none pr-10 bg-muted/50"
        />
        {script && (
          <button
            onClick={handleCopy}
            className="absolute top-8 right-2 p-2 rounded-lg hover:bg-muted transition-colors"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
        )}
      </div>

      {/* Stats */}
      <AnimatePresence>
        {wordCount > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-4 text-sm text-muted-foreground"
          >
            <span>{wordCount} słów</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              ~{estimatedDuration}s
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
