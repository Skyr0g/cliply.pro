import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Zap, Sparkles, Star } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export type VideoProvider = 'runway' | 'luma' | 'kling';

interface ProviderOption {
  id: VideoProvider;
  name: string;
  tierName: string;
  description: string;
  icon: React.ReactNode;
  badge?: string;
  credits: number;
}

const providers: ProviderOption[] = [
  {
    id: 'runway',
    name: 'Standard',
    tierName: 'Standard',
    description: 'Fast & reliable, great for quick iterations',
    icon: <Zap className="w-5 h-5" />,
    badge: 'Default',
    credits: 10,
  },
  {
    id: 'luma',
    name: 'Advanced',
    tierName: 'Advanced',
    description: 'Cinematic quality, realistic camera movements',
    icon: <Sparkles className="w-5 h-5" />,
    credits: 15,
  },
  {
    id: 'kling',
    name: 'Professional',
    tierName: 'Professional',
    description: 'Ultra-realistic results, best for portraits',
    icon: <Star className="w-5 h-5" />,
    badge: 'Premium',
    credits: 20,
  },
];

interface VideoProviderSelectorProps {
  value: VideoProvider;
  onChange: (provider: VideoProvider) => void;
  disabled?: boolean;
}

export const VideoProviderSelector = ({
  value,
  onChange,
  disabled,
}: VideoProviderSelectorProps) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Video Engine</label>
      <div className="grid grid-cols-3 gap-2">
        <TooltipProvider>
          {providers.map((provider) => (
            <Tooltip key={provider.id}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => onChange(provider.id)}
                  disabled={disabled}
                  className={cn(
                    'relative flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all',
                    'hover:border-primary/50 disabled:opacity-50 disabled:cursor-not-allowed',
                    value === provider.id
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-card/50 text-muted-foreground'
                  )}
                >
                  {provider.badge && (
                    <span className={cn(
                      'absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold',
                      provider.badge === 'Premium' 
                        ? 'bg-amber-500 text-amber-950' 
                        : 'bg-primary/20 text-primary'
                    )}>
                      {provider.badge}
                    </span>
                  )}
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    value === provider.id ? 'bg-primary/20' : 'bg-muted'
                  )}>
                    {provider.icon}
                  </div>
                  <span className="text-sm font-medium">{provider.name}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-[200px]">
                <p className="font-medium">{provider.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {provider.description}
                </p>
                <div className="mt-2 text-xs">
                  <span>{provider.credits} credits per video</span>
                </div>
              </TooltipContent>
            </Tooltip>
          ))}
        </TooltipProvider>
      </div>
    </div>
  );
};
