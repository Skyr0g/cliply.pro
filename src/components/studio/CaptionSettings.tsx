import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { 
  Subtitles,
  Type,
  Palette
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CaptionConfig {
  enabled: boolean;
  style: 'minimal' | 'bold' | 'highlight' | 'karaoke';
  position: 'top' | 'center' | 'bottom';
  fontSize: number;
  color: string;
  backgroundColor: string;
}

interface CaptionSettingsProps {
  config: CaptionConfig;
  onChange: (config: CaptionConfig) => void;
}

const CAPTION_STYLES = [
  { value: 'minimal', label: 'Minimalistyczny', description: 'Prosty tekst' },
  { value: 'bold', label: 'Pogrubiony', description: 'Grube litery z cieniem' },
  { value: 'highlight', label: 'Podświetlony', description: 'Słowo po słowie' },
  { value: 'karaoke', label: 'Karaoke', description: 'Animowane podświetlanie' },
];

const POSITIONS = [
  { value: 'top', label: 'Góra' },
  { value: 'center', label: 'Środek' },
  { value: 'bottom', label: 'Dół' },
];

const COLORS = [
  { value: '#FFFFFF', label: 'Biały' },
  { value: '#FFD700', label: 'Złoty' },
  { value: '#00D4FF', label: 'Cyan' },
  { value: '#FF6B6B', label: 'Koralowy' },
  { value: '#A855F7', label: 'Fioletowy' },
];

export const CaptionSettings = ({ config, onChange }: CaptionSettingsProps) => {
  const updateConfig = (updates: Partial<CaptionConfig>) => {
    onChange({ ...config, ...updates });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center">
            <Subtitles className="w-4 h-4 text-secondary" />
          </div>
          <h3 className="font-semibold">Napisy</h3>
        </div>
        <Switch
          checked={config.enabled}
          onCheckedChange={enabled => updateConfig({ enabled })}
        />
      </div>

      {config.enabled && (
        <div className="space-y-4 pt-2">
          {/* Style */}
          <div>
            <label className="text-sm font-medium mb-2 block text-muted-foreground">
              Styl napisów
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CAPTION_STYLES.map(style => (
                <button
                  key={style.value}
                  onClick={() => updateConfig({ style: style.value as CaptionConfig['style'] })}
                  className={cn(
                    'p-3 rounded-xl border text-left transition-all',
                    config.style === style.value
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <div className="font-medium text-sm">{style.label}</div>
                  <div className="text-xs text-muted-foreground">{style.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Position */}
          <div>
            <label className="text-sm font-medium mb-2 block text-muted-foreground">
              Pozycja
            </label>
            <Select
              value={config.position}
              onValueChange={(pos) => updateConfig({ position: pos as CaptionConfig['position'] })}
            >
              <SelectTrigger className="bg-muted/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {POSITIONS.map(pos => (
                  <SelectItem key={pos.value} value={pos.value}>
                    {pos.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Font Size */}
          <div>
            <label className="text-sm font-medium mb-2 block text-muted-foreground">
              Rozmiar: {config.fontSize}px
            </label>
            <Slider
              value={[config.fontSize]}
              onValueChange={([size]) => updateConfig({ fontSize: size })}
              min={16}
              max={48}
              step={2}
            />
          </div>

          {/* Color */}
          <div>
            <label className="text-sm font-medium mb-2 block text-muted-foreground">
              Kolor tekstu
            </label>
            <div className="flex gap-2">
              {COLORS.map(color => (
                <button
                  key={color.value}
                  onClick={() => updateConfig({ color: color.value })}
                  className={cn(
                    'w-8 h-8 rounded-full border-2 transition-all',
                    config.color === color.value
                      ? 'border-primary scale-110'
                      : 'border-transparent hover:scale-105'
                  )}
                  style={{ backgroundColor: color.value }}
                  title={color.label}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div 
            className="p-4 rounded-xl bg-muted/50 flex items-center justify-center"
            style={{ minHeight: '80px' }}
          >
            <span
              className={cn(
                'transition-all',
                config.style === 'bold' && 'font-bold drop-shadow-lg',
                config.style === 'highlight' && 'bg-black/50 px-2 py-1 rounded',
                config.style === 'karaoke' && 'font-bold'
              )}
              style={{
                fontSize: `${Math.min(config.fontSize, 24)}px`,
                color: config.color,
              }}
            >
              Przykładowy tekst napisów
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
