import { cn } from '@/lib/utils';
import { Coins, Zap, Crown, Sparkles } from 'lucide-react';

export type ImageTier = 'standard' | 'advanced' | 'professional';

export const IMAGE_TIER_CREDITS: Record<ImageTier, number> = {
  standard: 1,
  advanced: 4,
  professional: 16,
};

const tiers: { id: ImageTier; label: string; description: string; icon: React.ReactNode; credits: number }[] = [
  {
    id: 'standard',
    label: 'Standard',
    description: 'Fast generation, raw prompt',
    icon: <Zap className="w-4 h-4" />,
    credits: 1,
  },
  {
    id: 'advanced',
    label: 'Advanced',
    description: 'Enhanced prompt engineering',
    icon: <Sparkles className="w-4 h-4" />,
    credits: 4,
  },
  {
    id: 'professional',
    label: 'Professional',
    description: 'Premium model + enhanced prompt',
    icon: <Crown className="w-4 h-4" />,
    credits: 16,
  },
];

interface ImageTierSelectorProps {
  value: ImageTier;
  onChange: (tier: ImageTier) => void;
  disabled?: boolean;
}

export const ImageTierSelector = ({ value, onChange, disabled }: ImageTierSelectorProps) => {
  return (
    <div>
      <label className="text-sm font-medium mb-2 block">Quality tier</label>
      <div className="grid grid-cols-3 gap-2">
        {tiers.map((tier) => (
          <button
            key={tier.id}
            onClick={() => onChange(tier.id)}
            disabled={disabled}
            className={cn(
              'relative p-3 rounded-xl border-2 text-left transition-all',
              'hover:border-primary/50 disabled:opacity-50 disabled:cursor-not-allowed',
              value === tier.id
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-muted-foreground'
            )}
          >
            <div className="flex items-center gap-1.5 mb-1">
              {tier.icon}
              <span className="text-sm font-semibold">{tier.label}</span>
            </div>
            <p className="text-xs opacity-70 leading-tight">{tier.description}</p>
            <div className="flex items-center gap-1 mt-2 text-xs font-mono">
              <Coins className="w-3 h-3" />
              {tier.credits}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
