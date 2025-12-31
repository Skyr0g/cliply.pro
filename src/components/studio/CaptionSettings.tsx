import { useState, useEffect } from 'react';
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
import { motion, AnimatePresence } from 'framer-motion';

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

          {/* Live Preview */}
          <div>
            <label className="text-sm font-medium mb-2 block text-muted-foreground">
              Podgląd na żywo
            </label>
            <div 
              className="relative rounded-xl overflow-hidden bg-gradient-to-br from-zinc-900 to-zinc-800"
              style={{ aspectRatio: '16/9' }}
            >
              {/* Simulated video background */}
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMjIiIGZpbGwtb3BhY2l0eT0iMC4zIj48cGF0aCBkPSJNMCAwaDIwdjIwSDB6Ii8+PHBhdGggZD0iTTIwIDIwaDIwdjIwSDIweiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
              
              {/* Caption container with animated position */}
              <AnimatePresence mode="wait">
                <motion.div 
                  key={`${config.position}-${config.style}`}
                  initial={{ opacity: 0, y: config.position === 'top' ? -20 : config.position === 'bottom' ? 20 : 0, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className={cn(
                    'absolute left-0 right-0 flex justify-center px-4',
                    config.position === 'top' && 'top-4',
                    config.position === 'center' && 'top-1/2 -translate-y-1/2',
                    config.position === 'bottom' && 'bottom-4'
                  )}
                >
                  <motion.div
                    layout
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className={cn(
                      'text-center max-w-[90%]',
                      config.style === 'bold' && 'font-bold',
                      config.style === 'highlight' && 'bg-black/70 px-3 py-1.5 rounded-lg',
                      config.style === 'karaoke' && 'font-bold',
                      config.style === 'minimal' && 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]'
                    )}
                    style={{
                      fontSize: `${Math.min(config.fontSize * 0.6, 20)}px`,
                      color: config.color,
                      textShadow: config.style === 'bold' 
                        ? '2px 2px 4px rgba(0,0,0,0.9), -1px -1px 2px rgba(0,0,0,0.5)' 
                        : config.style !== 'highlight' 
                          ? '1px 1px 2px rgba(0,0,0,0.8)' 
                          : 'none',
                    }}
                  >
                    {config.style === 'karaoke' ? (
                      <span>
                        <motion.span 
                          initial={{ opacity: 0.4 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
                          style={{ color: config.color }}
                        >
                          Przykładowy
                        </motion.span>
                        {' '}
                        <motion.span 
                          initial={{ opacity: 1 }}
                          animate={{ opacity: 0.4 }}
                          transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
                          style={{ color: config.color }}
                        >
                          tekst napisów
                        </motion.span>
                      </span>
                    ) : config.style === 'highlight' ? (
                      <span>
                        <motion.span 
                          className="px-1 rounded"
                          initial={{ backgroundColor: 'transparent' }}
                          animate={{ backgroundColor: 'hsl(var(--primary) / 0.8)' }}
                          transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse', repeatDelay: 0.5 }}
                        >
                          Przykładowy
                        </motion.span>
                        {' '}tekst napisów
                      </span>
                    ) : (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        Przykładowy tekst napisów
                      </motion.span>
                    )}
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {/* Video simulation overlay */}
              <div className="absolute bottom-2 right-2 text-xs text-white/50 font-mono">
                16:9 Preview
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
