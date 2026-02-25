import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Coins, TrendingDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// Credit costs per tier (used externally)
export const PROVIDER_COSTS = {
  runway: 10,
  luma: 15,
  kling: 20,
  seedance: 15,
  sora2: 20,
  higgsfield: 12,
  nanobanana: 10,
  image: 1,
  'image-standard': 1,
  'image-advanced': 4,
  'image-professional': 16,
} as const;

interface CreditsDisplayProps {
  className?: string;
  showDetails?: boolean;
}

export const CreditsDisplay = ({ className, showDetails = false }: CreditsDisplayProps) => {
  const navigate = useNavigate();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCredits();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('credits-changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'user_credits',
        },
        (payload) => {
          if (payload.new && 'balance' in payload.new) {
            setBalance(payload.new.balance as number);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchCredits = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Use the secure database function to get balance
      const { data, error } = await supabase.rpc('get_credit_balance');

      if (error) throw error;
      
      const creditBalance = data as number | null;
      setBalance(creditBalance ?? 0);
    } catch (error) {
      console.error('Failed to fetch credits:', error);
    } finally {
      setLoading(false);
    }
  };

  const isLow = balance !== null && balance < 20;

  if (loading) {
    return (
      <div className={cn('flex items-center gap-2 text-muted-foreground', className)}>
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm">Loading...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => navigate('/usage')}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all cursor-pointer',
                'shadow-md backdrop-blur-sm',
                'hover:scale-105 active:scale-95',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                isLow
                  ? 'border-destructive/60 bg-card/70 text-destructive shadow-destructive/20 hover:bg-card/80 hover:shadow-destructive/35'
                  : 'border-primary/55 bg-card/70 text-primary shadow-primary/20 hover:bg-card/80 hover:shadow-primary/40',
                className
              )}
            >
              {isLow ? (
                <TrendingDown className="w-4 h-4" />
              ) : (
                <Coins className="w-4 h-4" />
              )}
              <span className="text-sm font-semibold">{balance ?? 0}</span>
              <span className="text-xs opacity-70">credits</span>
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="max-w-[250px]">
            <p className="font-medium mb-2">Credit Costs</p>
            <div className="space-y-1 text-xs">
              <p className="font-medium text-muted-foreground mb-1">Images</p>
              <div className="flex justify-between gap-4">
                <span>Quick generation</span>
                <span className="font-mono">1 credit</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>High quality</span>
                <span className="font-mono">4 credits</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Ultra quality</span>
                <span className="font-mono">16 credits</span>
              </div>
              <p className="font-medium text-muted-foreground mt-2 mb-1">Videos</p>
              <div className="flex justify-between gap-4">
                <span>Runway (Quick)</span>
                <span className="font-mono">10 credits</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Nano Banana (Fast)</span>
                <span className="font-mono">10 credits</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Higgsfield</span>
                <span className="font-mono">12 credits</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Luma (High quality)</span>
                <span className="font-mono">15 credits</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Seedance (Realistic)</span>
                <span className="font-mono">15 credits</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Sora 2 (Ultra)</span>
                <span className="font-mono">20 credits</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Kling (Ultra)</span>
                <span className="font-mono">20 credits</span>
              </div>
            </div>
            {isLow && (
              <p className="mt-2 text-destructive text-xs">
                Low balance! Consider upgrading your plan.
              </p>
            )}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};
