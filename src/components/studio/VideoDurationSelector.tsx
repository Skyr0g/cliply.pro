import { Slider } from '@/components/ui/slider';
import { Clock, Film, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface VideoDurationSelectorProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  maxDuration?: number;
  scriptBasedDuration?: number | null;
  isHybridMode?: boolean;
  className?: string;
}

export const VideoDurationSelector = ({
  value,
  onChange,
  disabled = false,
  maxDuration = 180,
  scriptBasedDuration = null,
  isHybridMode = false,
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

  // Single-clip: max 10s. Hybrid (script-to-video): up to maxDuration
  const effectiveMax = isHybridMode ? maxDuration : 10;
  const allPresets = [5, 10, 30, 60, 120, 180];
  const presets = allPresets.filter(p => p <= effectiveMax);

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

      {/* Hybrid composition info */}
      {isHybridMode && (
        <div className="text-xs bg-primary/5 border border-primary/20 rounded-lg px-3 py-2 flex items-start gap-2">
          <Layers className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
          <span className="text-muted-foreground">
            <span className="font-medium text-foreground">Hybrid Composition</span> — Your script is split into segments with stock footage and AI clips, stitched into a longer video (up to 3 min).
          </span>
        </div>
      )}

      {/* Single-clip limit info */}
      {!isHybridMode && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 flex items-start gap-2 cursor-help">
                <Film className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span>
                  Single-clip AI generation — max <span className="font-medium text-foreground">10s</span>. Use <span className="font-medium text-foreground">Script-to-Video</span> for longer videos.
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[260px]">
              <p className="text-xs">AI providers generate clips up to 10 seconds. For longer videos, switch to "Script-to-Video" which uses Hybrid Composition to stitch multiple segments together.</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}

      <Slider
        value={[value]}
        onValueChange={([newValue]) => onChange(newValue)}
        min={5}
        max={effectiveMax}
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
