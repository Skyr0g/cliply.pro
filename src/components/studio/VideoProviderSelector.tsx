import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { Coins } from 'lucide-react';
import { PROVIDER_COSTS } from './CreditsDisplay';

export type VideoProvider = 'runway' | 'luma' | 'kling' | 'seedance' | 'sora2' | 'higgsfield' | 'nanobanana';

interface ProviderOption {
  id: VideoProvider;
  name: string;
  description: string;
  credits: number;
  badge?: string;
  disabled?: boolean;
}

const PROVIDERS: ProviderOption[] = [
  {
    id: 'runway',
    name: 'Runway',
    description: 'Fast & reliable',
    credits: PROVIDER_COSTS.runway,
    badge: 'Quick',
  },
  {
    id: 'luma',
    name: 'Luma',
    description: 'High quality, cinematic',
    credits: PROVIDER_COSTS.luma,
  },
  {
    id: 'sora2',
    name: 'Sora 2',
    description: 'OpenAI, ultra realistic',
    credits: PROVIDER_COSTS.sora2,
    badge: 'New',
  },
  {
    id: 'seedance',
    name: 'Seedance 2',
    description: 'Temporarily unavailable',
    credits: PROVIDER_COSTS.seedance,
    badge: 'Soon',
    disabled: true,
  },
  {
    id: 'higgsfield',
    name: 'Higgsfield',
    description: 'Character animation',
    credits: PROVIDER_COSTS.higgsfield,
    badge: 'New',
  },
  {
    id: 'nanobanana',
    name: 'Nano Banana',
    description: 'Fast & affordable',
    credits: PROVIDER_COSTS.nanobanana,
  },
  {
    id: 'kling',
    name: 'Kling',
    description: 'Ultra quality, detailed',
    credits: PROVIDER_COSTS.kling,
    badge: 'Pro',
  },
];

interface VideoProviderSelectorProps {
  value: VideoProvider;
  onChange: (provider: VideoProvider) => void;
  disabled?: boolean;
}

export const VideoProviderSelector = ({ value, onChange, disabled }: VideoProviderSelectorProps) => {
  return (
    <div>
      <label className="text-sm font-medium mb-2 block">Video AI Provider</label>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {PROVIDERS.map((provider) => (
          <button
            key={provider.id}
            onClick={() => !disabled && !provider.disabled && onChange(provider.id)}
            disabled={disabled || provider.disabled}
            className={cn(
              'relative p-3 rounded-xl border-2 text-left transition-all',
              'hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              value === provider.id
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border bg-card/50 text-muted-foreground hover:text-foreground',
              (disabled || provider.disabled) && 'opacity-50 cursor-not-allowed hover:border-border'
            )}
          >
            {provider.badge && (
              <span className={cn(
                'absolute -top-2 -right-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                provider.badge === 'New' 
                  ? 'bg-accent text-accent-foreground' 
                  : provider.badge === 'Pro'
                    ? 'bg-secondary text-secondary-foreground'
                    : 'bg-muted text-muted-foreground'
              )}>
                {provider.badge}
              </span>
            )}
            <div className="font-semibold text-sm">{provider.name}</div>
            <div className="text-[11px] opacity-70 mt-0.5 leading-tight">{provider.description}</div>
            <div className="flex items-center gap-1 mt-1.5 text-xs font-mono">
              <Coins className="w-3 h-3" />
              {provider.credits}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
