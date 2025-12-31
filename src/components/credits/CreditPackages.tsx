import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Coins, Sparkles, Crown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CreditPackage {
  id: string;
  priceId: string;
  credits: number;
  price: number;
  label: string;
  description: string;
  icon: React.ReactNode;
  popular?: boolean;
}

const packages: CreditPackage[] = [
  {
    id: 'starter',
    priceId: 'price_1SkXflPyQXY5tYmCPVMOz2KK',
    credits: 50,
    price: 4.99,
    label: 'Starter',
    description: 'Perfect for trying out',
    icon: <Coins className="w-6 h-6" />,
  },
  {
    id: 'popular',
    priceId: 'price_1SkXgcPyQXY5tYmCznV5myDk',
    credits: 150,
    price: 9.99,
    label: 'Popular',
    description: 'Best value for creators',
    icon: <Sparkles className="w-6 h-6" />,
    popular: true,
  },
  {
    id: 'premium',
    priceId: 'price_1SkXgwPyQXY5tYmCBhRCv4SB',
    credits: 500,
    price: 19.99,
    label: 'Premium',
    description: 'For power users',
    icon: <Crown className="w-6 h-6" />,
  },
];

interface CreditPackagesProps {
  onPurchaseComplete?: () => void;
}

export const CreditPackages = ({ onPurchaseComplete }: CreditPackagesProps) => {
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
        onPurchaseComplete?.();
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {packages.map((pkg) => (
        <div
          key={pkg.id}
          className={cn(
            'relative flex flex-col p-6 rounded-2xl border-2 transition-all',
            'hover:border-primary/50 hover:shadow-lg',
            pkg.popular
              ? 'border-primary bg-primary/5'
              : 'border-border bg-card'
          )}
        >
          {pkg.popular && (
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold bg-primary text-primary-foreground">
              Most Popular
            </span>
          )}

          <div className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center mb-4',
            pkg.popular ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
          )}>
            {pkg.icon}
          </div>

          <h3 className="text-lg font-semibold">{pkg.label}</h3>
          <p className="text-sm text-muted-foreground mb-4">{pkg.description}</p>

          <div className="flex items-baseline gap-1 mb-2">
            <span className="text-3xl font-bold">{pkg.credits}</span>
            <span className="text-muted-foreground">credits</span>
          </div>

          <div className="text-2xl font-semibold mb-4">
            ${pkg.price.toFixed(2)}
          </div>

          <div className="text-xs text-muted-foreground mb-4">
            ${(pkg.price / pkg.credits * 10).toFixed(2)} per 10 credits
          </div>

          <Button
            onClick={() => handlePurchase(pkg)}
            disabled={loading !== null}
            variant={pkg.popular ? 'default' : 'outline'}
            className="w-full mt-auto"
          >
            {loading === pkg.id ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            Buy Credits
          </Button>
        </div>
      ))}
    </div>
  );
};
