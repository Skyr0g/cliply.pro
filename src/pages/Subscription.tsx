import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditsDisplay } from '@/components/studio/CreditsDisplay';
import { UserMenu } from '@/components/studio/UserMenu';
import { SubscriptionPlans } from '@/components/credits/SubscriptionPlans';
import { SEOHead } from '@/components/SEOHead';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Play, Zap, Calendar, AlertTriangle, ExternalLink, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface SubscriptionStatus {
  subscribed: boolean;
  tier: string | null;
  credits_per_month: number;
  subscription_end: string | null;
  price: number | null;
}

const TIER_INFO: Record<string, { label: string; color: string }> = {
  basic:     { label: 'Basic',     color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  pro:       { label: 'Pro',       color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
  unlimited: { label: 'Unlimited', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
};

const Subscription = () => {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);

  const fetchStatus = async () => {
    setStatusLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription');
      if (error) throw error;
      setStatus(data);
    } catch (err) {
      console.error('Failed to check subscription:', err);
      toast.error(t('common.error'));
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) fetchStatus();
  }, [user]);

  const openPortal = async () => {
    setPortalLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal');
      if (error) throw error;
      if (data?.url) window.open(data.url, '_blank');
    } catch (err: any) {
      toast.error(err.message || t('common.error'));
    } finally {
      setPortalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) return null;

  const tier = status?.tier ? TIER_INFO[status.tier] : null;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Pricing & Subscription"
        description="Choose the right plan for your content creation needs. Get credits for AI video generation, image creation, and social media publishing."
        canonical="https://cliply.pro/subscription"
      />
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent to-secondary">
              <Play className="h-4 w-4 fill-primary-foreground text-primary-foreground" />
            </div>
            <span className="font-heading text-xl font-bold">
              cliply<span className="text-primary">.pro</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <CreditsDisplay />
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-10 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-heading font-bold mb-1">{t('subscription.title')}</h1>
              <p className="text-muted-foreground">{t('subscription.subtitle')}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={fetchStatus} disabled={statusLoading} className="text-muted-foreground">
              <RefreshCw className={`h-4 w-4 mr-2 ${statusLoading ? 'animate-spin' : ''}`} />
              {t('subscription.refresh')}
            </Button>
          </div>

          {statusLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : status?.subscribed ? (
            <div className="rounded-2xl border border-green-500/40 bg-green-500/5 p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-lg leading-tight">
                      {tier?.label ?? status.tier} {t('subscription.plan')}
                    </p>
                    <Badge variant="outline" className={`mt-1 text-xs ${tier?.color ?? ''}`}>
                      {t('subscription.active')}
                    </Badge>
                  </div>
                </div>
                {status.price && (
                  <div className="text-right">
                    <p className="text-2xl font-bold">${status.price}</p>
                    <p className="text-xs text-muted-foreground">{t('subscription.perMonth')}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-card/50 border border-border/40 p-4">
                  <p className="text-xs text-muted-foreground mb-1">{t('subscription.monthlyCredits')}</p>
                  <p className="text-xl font-bold">{status.credits_per_month}</p>
                  <p className="text-xs text-muted-foreground">{t('subscription.creditsPerMonth')}</p>
                </div>
                {status.subscription_end && (
                  <div className="rounded-xl bg-card/50 border border-border/40 p-4">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {t('subscription.nextBilling')}
                    </div>
                    <p className="text-xl font-bold">
                      {format(new Date(status.subscription_end), 'MMM d')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(status.subscription_end), 'yyyy')}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Button variant="outline" onClick={openPortal} disabled={portalLoading} className="flex-1 gap-2">
                  <ExternalLink className="h-4 w-4" />
                  {portalLoading ? t('subscription.opening') : t('subscription.manageBilling')}
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10 gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      {t('subscription.cancelSubscription')}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t('subscription.cancelTitle')}</AlertDialogTitle>
                      <AlertDialogDescription className="space-y-2">
                        <span className="block">
                          {tier?.label ?? status.tier} — {status.subscription_end
                            ? format(new Date(status.subscription_end), 'MMMM d, yyyy')
                            : ''}
                        </span>
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t('subscription.cancelKeep')}</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={openPortal}
                      >
                        {t('subscription.cancelContinue')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-2xl border border-border/50 bg-card/30 p-6 text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto">
                  <Zap className="w-7 h-7 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold">{t('subscription.noSubscription')}</h3>
                <p className="text-muted-foreground text-sm">{t('subscription.noSubscriptionDesc')}</p>
              </div>

              <div>
                <h2 className="text-lg font-semibold mb-4">{t('subscription.choosePlan')}</h2>
                <SubscriptionPlans currentTier={null} onSubscribeComplete={fetchStatus} />
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default Subscription;
