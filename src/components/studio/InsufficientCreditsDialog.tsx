import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Coins, Sparkles, Crown, Loader2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CreditPackage {
  id: string;
  priceId: string;
  credits: number;
  price: number;
  label: string;
  icon: React.ReactNode;
  popular?: boolean;
}

const packages: CreditPackage[] = [
  {
    id: 'starter',
    priceId: 'price_1T4PSDLbTJokVG190N9RAerM',
    credits: 50,
    price: 4.99,
    label: 'Starter',
    icon: <Coins className="w-5 h-5" />,
  },
  {
    id: 'popular',
    priceId: 'price_1T4PSHLbTJokVG19cc9uG54H',
    credits: 150,
    price: 9.99,
    label: 'Popular',
    icon: <Sparkles className="w-5 h-5" />,
    popular: true,
  },
  {
    id: 'premium',
    priceId: 'price_1T4PSDLbTJokVG19ntaeL2a3',
    credits: 500,
    price: 19.99,
    label: 'Premium',
    icon: <Crown className="w-5 h-5" />,
  },
];

interface InsufficientCreditsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  creditsNeeded: number;
  currentBalance: number;
}

export const InsufficientCreditsDialog = ({
  open,
  onOpenChange,
  creditsNeeded,
  currentBalance,
}: InsufficientCreditsDialogProps) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<string | null>(null);

  const handlePurchase = async (pkg: CreditPackage) => {
    try {
      setLoading(pkg.id);

      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceId: pkg.priceId },
      });

      if (error) throw error;

      if (data?.url) {
        window.open(data.url, '_blank');
        toast.success('Redirecting to checkout...');
        onOpenChange(false);
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Purchase error:', error);
      toast.error('Failed to start checkout. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const deficit = creditsNeeded - currentBalance;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-full bg-destructive/15 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <DialogTitle>Insufficient Credits</DialogTitle>
              <DialogDescription className="mt-1">
                You need <span className="font-semibold text-foreground">{creditsNeeded}</span> credits but only have{' '}
                <span className="font-semibold text-foreground">{currentBalance}</span>. Top up to continue.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3 mt-2">
          {packages.map((pkg) => {
            const coversDeficit = pkg.credits >= deficit;
            return (
              <button
                key={pkg.id}
                onClick={() => handlePurchase(pkg)}
                disabled={loading !== null}
                className={cn(
                  'relative flex flex-col items-center p-4 rounded-xl border-2 transition-all text-center',
                  'hover:border-primary/60 hover:shadow-md',
                  pkg.popular
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-card',
                  loading === pkg.id && 'opacity-70'
                )}
              >
                {pkg.popular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary text-primary-foreground whitespace-nowrap">
                    Best Value
                  </span>
                )}

                <div
                  className={cn(
                    'w-9 h-9 rounded-lg flex items-center justify-center mb-2',
                    pkg.popular ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                  )}
                >
                  {loading === pkg.id ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    pkg.icon
                  )}
                </div>

                <span className="text-2xl font-bold">{pkg.credits}</span>
                <span className="text-xs text-muted-foreground">credits</span>
                <span className="text-sm font-semibold mt-1">${pkg.price.toFixed(2)}</span>

                {coversDeficit && (
                  <span className="text-[10px] text-green-500 font-medium mt-1">
                    ✓ Covers this generation
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onOpenChange(false);
              navigate('/subscription');
            }}
          >
            View subscription plans
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
