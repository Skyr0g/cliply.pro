import { cn } from '@/lib/utils';
import { Instagram, Music2, Globe } from 'lucide-react';

export type SocialPlatform = 'instagram-post' | 'instagram-reel' | 'tiktok' | 'default';

export interface SocialFormat {
  id: SocialPlatform;
  label: string;
  sublabel: string;
  ratio: string;
  width: number;
  height: number;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
}

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

export const SOCIAL_FORMATS: SocialFormat[] = [
  {
    id: 'default',
    label: 'No preference',
    sublabel: '16:9',
    ratio: '16:9',
    width: 1280,
    height: 720,
    icon: Globe,
    iconColor: 'text-muted-foreground',
  },
  {
    id: 'instagram-post',
    label: 'Instagram Post',
    sublabel: '1:1 · 1080×1080',
    ratio: '1:1',
    width: 1080,
    height: 1080,
    icon: Instagram,
    iconColor: 'text-pink-500',
  },
  {
    id: 'instagram-reel',
    label: 'Instagram Reel',
    sublabel: '9:16 · 1080×1920',
    ratio: '9:16',
    width: 1080,
    height: 1920,
    icon: Instagram,
    iconColor: 'text-pink-500',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    sublabel: '9:16 · 1080×1920',
    ratio: '9:16',
    width: 1080,
    height: 1920,
    icon: TikTokIcon,
    iconColor: 'text-foreground',
  },
];

// Map platform to Seedream/Flux image_size param
export const PLATFORM_TO_IMAGE_SIZE: Record<SocialPlatform, string> = {
  'default': 'landscape_16_9',
  'instagram-post': 'square_hd',
  'instagram-reel': 'portrait_16_9',
  'tiktok': 'portrait_16_9',
};

interface SocialFormatSelectorProps {
  value: SocialPlatform;
  onChange: (format: SocialPlatform) => void;
  disabled?: boolean;
}

export const SocialFormatSelector = ({ value, onChange, disabled }: SocialFormatSelectorProps) => {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Publishing format</label>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SOCIAL_FORMATS.map((fmt) => {
          const Icon = fmt.icon;
          const isSelected = value === fmt.id;
          // Visual ratio preview
          const isPortrait = fmt.height > fmt.width;
          const isSquare = fmt.width === fmt.height;

          return (
            <button
              key={fmt.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(fmt.id)}
              className={cn(
                'flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-center',
                isSelected
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/40 bg-card/50',
                disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              {/* Aspect ratio preview box */}
              <div className="flex items-center justify-center h-12">
                <div
                  className={cn(
                    'border-2 rounded flex items-center justify-center',
                    isSelected ? 'border-primary' : 'border-muted-foreground/40'
                  )}
                  style={{
                    width: isPortrait ? 20 : isSquare ? 28 : 44,
                    height: isPortrait ? 36 : isSquare ? 28 : 26,
                  }}
                >
                  <Icon className={cn('w-3 h-3', fmt.iconColor)} />
                </div>
              </div>
              <div>
                <p className="text-xs font-medium leading-tight">{fmt.label}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{fmt.sublabel}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
