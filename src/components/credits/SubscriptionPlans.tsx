import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Zap, Star, Rocket, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SubscriptionPlan {
  id: string;
  priceId: string;
  credits: number;
  price: number;
  label: string;
  description: string;
  icon: React.ReactNode;
  features: string[];
  popular?: boolean;
}

const plans: SubscriptionPlan[] = [
  {
    id: 'basic',
    priceId: 'price_1T4PSELbTJokVG19nc9xw7kC',
    credits: 100,
    price: 9.99,
    label: 'Basic',
    description: 'For casual creators',
    icon: <Zap className="w-6 h-6" />,
    features: [
      '100 credits monthly',
      '~10 video generations',
      '~20 image generations',
      '10 concurrent generations',
      'Basic support',
    ],
  },
  {
    id: 'pro',
    priceId: 'price_1T4PSGLbTJokVG19iLsjHRSY',
    credits: 300,
    price: 19.99,
    label: 'Pro',
    description: 'Best for regular creators',
    icon: <Star className="w-6 h-6" />,
    features: [
      '300 credits monthly',
      '~30 video generations',
      '~60 image generations',
      '10 concurrent generations',
      'Priority support',
      'Early access to features',
    ],
    popular: true,
  },
  {
    id: 'unlimited',
    priceId: 'price_1T4PSHLbTJokVG19xKoB7hl0',
    credits: 800,
    price: 39.99,
    label: 'Unlimited',
    description: 'For power users',
    icon: <Rocket className="w-6 h-6" />,
    features: [
      '800 credits monthly',
      '~80 video generations',
      '~160 image generations',
      '10 concurrent generations',
      'Premium support',
      'Early access to features',
      'Custom style presets',
    ],
  },
];

interface SubscriptionPlansProps {
  currentTier?: string | null;
  onSubscribeComplete?: () => void;
}

export const SubscriptionPlans = ({ currentTier, onSubscribeComplete }: SubscriptionPlansProps) => {
  const [loading, setLoading] = useState<string | null>(null);

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    try {
      setLoading(plan.id);
      
      const { data, error } = await supabase.functions.invoke('create-subscription-checkout', {
        body: { priceId: plan.priceId },
      });

      if (error) throw error;

      if (data?.url) {
        window.open(data.url, '_blank');
        toast.success('Redirecting to checkout...');
        onSubscribeComplete?.();
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error: any) {
      console.error('Subscribe error:', error);
      toast.error(error.message || 'Failed to start checkout. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {plans.map((plan) => {
        const isCurrentPlan = currentTier === plan.id;
        
        return (
          <div
            key={plan.id}
            className={cn(
              'relative flex flex-col p-6 rounded-2xl border-2 transition-all',
              'hover:border-primary/50 hover:shadow-lg',
              plan.popular
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card',
              isCurrentPlan && 'ring-2 ring-green-500 border-green-500'
            )}
          >
            {plan.popular && !isCurrentPlan && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold bg-primary text-primary-foreground">
                Most Popular
              </span>
            )}
            
            {isCurrentPlan && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold bg-green-500 text-white">
                Current Plan
              </span>
            )}

            <div className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center mb-4',
              plan.popular ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
            )}>
              {plan.icon}
            </div>

            <h3 className="text-lg font-semibold">{plan.label}</h3>
            <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>

            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-3xl font-bold">${plan.price.toFixed(2)}</span>
              <span className="text-muted-foreground">/month</span>
            </div>

            <div className="text-sm text-primary font-medium mb-4">
              {plan.credits} credits/month
            </div>

            <ul className="space-y-2 mb-6 flex-grow">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span className="text-muted-foreground">{feature}</span>
                </li>
              ))}
            </ul>

            <Button
              onClick={() => handleSubscribe(plan)}
              disabled={loading !== null || isCurrentPlan}
              variant={plan.popular ? 'default' : 'outline'}
              className="w-full mt-auto"
            >
              {loading === plan.id ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              {isCurrentPlan ? 'Current Plan' : 'Subscribe'}
            </Button>
          </div>
        );
      })}
    </div>
  );
};
