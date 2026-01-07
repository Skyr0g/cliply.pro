import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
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
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ScriptGeneratorCompactProps {
  onScriptGenerated: (script: string) => void;
  disabled?: boolean;
}

const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'energetic', label: 'Energetic' },
  { value: 'educational', label: 'Educational' },
  { value: 'inspiring', label: 'Inspiring' },
  { value: 'humorous', label: 'Humorous' },
];

export const ScriptGeneratorCompact = ({ 
  onScriptGenerated, 
  disabled = false 
}: ScriptGeneratorCompactProps) => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('professional');
  const [duration, setDuration] = useState([30]);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error('Please enter a script topic');
      return;
    }

    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-script', {
        body: {
          topic,
          tone,
          duration: duration[0],
          language: 'en',
        },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      onScriptGenerated(data.script);
      toast.success('Script generated!');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate script';
      toast.error(message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card/50 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
        </div>
        <span className="text-sm font-medium">AI Script Generator</span>
      </div>

      {/* Topic input */}
      <Input
        value={topic}
        onChange={e => setTopic(e.target.value)}
        placeholder="Enter topic, e.g. 5 productivity hacks..."
        className="bg-muted/50"
        disabled={disabled || generating}
      />

      {/* Tone and Duration row */}
      <div className="flex gap-2 items-end">
        <div className="flex-1">
          <label className="text-xs text-muted-foreground mb-1 block">Tone</label>
          <Select value={tone} onValueChange={setTone} disabled={disabled || generating}>
            <SelectTrigger className="bg-muted/50 h-9">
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

        <div className="flex-1">
          <label className="text-xs text-muted-foreground mb-1 block">
            Duration: {duration[0]}s
          </label>
          <Slider
            value={duration}
            onValueChange={setDuration}
            min={15}
            max={120}
            step={5}
            disabled={disabled || generating}
          />
        </div>

        <Button
          onClick={handleGenerate}
          disabled={generating || !topic.trim() || disabled}
          size="sm"
          className="h-9"
        >
          {generating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Wand2 className="w-4 h-4 mr-1" />
              Generate
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
