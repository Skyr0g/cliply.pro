import { Slider } from '@/components/ui/slider';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VideoDurationSelectorProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  maxDuration?: number;
  scriptBasedDuration?: number | null;
  className?: string;
}

export const VideoDurationSelector = ({
  value,
  onChange,
  disabled = false,
  maxDuration = 180,
  scriptBasedDuration = null,
  className
}: VideoDurationSelectorProps) => {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    return `${secs}s`;
  };

  const presets = [5, 10, 30, 60, 120, 180].filter(p => p <= maxDuration);

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium flex items-center gap-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          Video Duration
        </label>
        <span className="text-sm font-medium text-primary">
          {formatDuration(value)}
        </span>
      </div>

      {scriptBasedDuration !== null && (
        <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
          ⏱️ Estimated duration based on script: <span className="font-medium text-foreground">{formatDuration(scriptBasedDuration)}</span>
        </div>
      )}

      <Slider
        value={[value]}
        onValueChange={([newValue]) => onChange(newValue)}
        min={5}
        max={maxDuration}
        step={5}
        disabled={disabled || scriptBasedDuration !== null}
        className="w-full"
      />

      <div className="flex gap-1.5 flex-wrap">
        {presets.map((preset) => (
          <button
            key={preset}
            onClick={() => onChange(preset)}
            disabled={disabled || scriptBasedDuration !== null}
            className={cn(
              "px-2.5 py-1 text-xs rounded-md border transition-all",
              value === preset
                ? "border-primary bg-primary/10 text-primary"
                : "border-border hover:border-primary/50 text-muted-foreground hover:text-foreground",
              (disabled || scriptBasedDuration !== null) && "opacity-50 cursor-not-allowed"
            )}
          >
            {formatDuration(preset)}
          </button>
        ))}
      </div>
    </div>
  );
};
