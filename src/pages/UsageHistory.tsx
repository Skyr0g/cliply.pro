import { useEffect, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Coins, TrendingDown, Calendar, Filter, CreditCard, Plus, Settings, Play } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tabs, TabsContent, TabsList, TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { CreditsDisplay } from "@/components/studio/CreditsDisplay";
import { UserMenu } from "@/components/studio/UserMenu";
import { CreditPackages } from "@/components/credits/CreditPackages";
import { SubscriptionPlans } from "@/components/credits/SubscriptionPlans";
import { SEOHead } from "@/components/SEOHead";

interface UsageLog {
  id: string;
  provider: string;
  content_type: string;
  credits_used: number;
  created_at: string;
  project_id: string | null;
  type: 'debit';
}

interface CreditTransaction {
  id: string;
  amount: number;
  transaction_type: string;
  description: string | null;
  subscription_tier: string | null;
  subscription_end: string | null;
  created_at: string;
  type: 'credit';
}

type UnifiedTransaction = UsageLog | CreditTransaction;

interface UsageStats {
  totalCreditsUsed: number;
  totalCreditsAdded: number;
  totalTransactions: number;
}

interface SubscriptionStatus {
  subscribed: boolean;
  tier: string | null;
  credits_per_month: number;
  subscription_end: string | null;
}

const PROVIDER_LABELS: Record<string, string> = {
  runway: "Video Generation",
  luma: "Video Generation",
  kling: "Video Generation",
  image: "Image Generation",
};

const PROVIDER_COLORS: Record<string, string> = {
  runway: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  luma: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  kling: "bg-green-500/20 text-green-400 border-green-500/30",
  image: "bg-orange-500/20 text-orange-400 border-orange-500/30",
};

const TRANSACTION_TYPE_LABELS: Record<string, string> = {
  one_time_purchase: "Credit Purchase",
  subscription_initial: "Subscription",
  subscription_renewal: "Subscription Renewal",
};

const TIER_LABELS: Record<string, string> = {
  basic: "Basic",
  pro: "Pro",
  unlimited: "Unlimited",
};

const UsageHistory = () => {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [transactions, setTransactions] = useState<UnifiedTransaction[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);
  const [stats, setStats] = useState<UsageStats>({
    totalCreditsUsed: 0,
    totalCreditsAdded: 0,
    totalTransactions: 0,
  });

  useEffect(() => {
    const paymentStatus = searchParams.get("payment");
    const subscriptionSuccess = searchParams.get("subscription");
    const credits = searchParams.get("credits");
    
    if (paymentStatus === "success") {
      toast.success(`Payment successful! ${credits ? `${credits} credits` : "Credits"} will be added to your account shortly.`);
      setSearchParams({});
    }
    
    if (subscriptionSuccess === "success") {
      toast.success("Subscription activated! Your credits will be added shortly.");
      setSearchParams({});
      checkSubscriptionStatus();
    }
  }, [searchParams, setSearchParams]);

  const checkSubscriptionStatus = async () => {
    try {
      setSubscriptionLoading(true);
      const { data, error } = await supabase.functions.invoke('check-subscription');
      if (error) throw error;
      setSubscriptionStatus(data);
    } catch (error) {
      console.error('Failed to check subscription:', error);
    } finally {
      setSubscriptionLoading(false);
    }
  };

  useEffect(() => {
    if (user) checkSubscriptionStatus();
  }, [user]);

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  useEffect(() => {
    const loadTransactions = async () => {
      if (!user) return;
      
      // Load usage logs (spending)
      let usageQuery = supabase.from("usage_logs").select("*").order("created_at", { ascending: false });
      if (filter === "purchases") {
        // Skip usage logs when filtering for purchases
      } else if (filter !== "all") {
        usageQuery = usageQuery.eq("provider", filter);
      }
      
      // Load credit transactions (purchases/subscriptions)
      const creditQuery = supabase.from("credit_transactions").select("*").order("created_at", { ascending: false });
      
      const [usageResult, creditResult] = await Promise.all([
        filter === "purchases" ? Promise.resolve({ data: [], error: null }) : usageQuery,
        (filter === "all" || filter === "purchases") ? creditQuery : Promise.resolve({ data: [], error: null }),
      ]);
      
      const unified: UnifiedTransaction[] = [];
      
      if (!usageResult.error && usageResult.data) {
        for (const log of usageResult.data) {
          unified.push({ ...log, type: 'debit' as const });
        }
      }
      
      if (!creditResult.error && creditResult.data) {
        for (const tx of creditResult.data) {
          unified.push({ ...tx, type: 'credit' as const });
        }
      }
      
      // Sort by date descending
      unified.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      
      setTransactions(unified);
      
      const totalCreditsUsed = unified.filter(t => t.type === 'debit').reduce((sum, t) => sum + (t as UsageLog).credits_used, 0);
      const totalCreditsAdded = unified.filter(t => t.type === 'credit').reduce((sum, t) => sum + (t as CreditTransaction).amount, 0);
      setStats({ totalCreditsUsed, totalCreditsAdded, totalTransactions: unified.length });
      
      setLogsLoading(false);
    };
    if (user) loadTransactions();
  }, [user, filter]);

  const handleManageSubscription = async () => {
    try {
      setPortalLoading(true);
      const { data, error } = await supabase.functions.invoke('customer-portal');
      if (error) throw error;
      if (data?.url) window.open(data.url, '_blank');
    } catch (error: any) {
      console.error('Portal error:', error);
      toast.error(error.message || 'Failed to open customer portal');
    } finally {
      setPortalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <SEOHead
        title="Usage History"
        description="Review your Cliply credit usage, transaction history and subscription plan details."
        canonical="https://cliply.pro/usage"
        noindex
      />
    <div className="min-h-screen bg-background">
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
            <Dialog open={purchaseDialogOpen} onOpenChange={setPurchaseDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/35 hover:shadow-primary/60 transition-all hover:brightness-110">
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">{t('usage.buyCredits')}</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    {t('usage.getMoreCredits')}
                  </DialogTitle>
                  <DialogDescription>{t('usage.getMoreCreditsDesc')}</DialogDescription>
                </DialogHeader>
                <Tabs defaultValue="subscription" className="mt-4">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="subscription">{t('usage.monthlyPlans')}</TabsTrigger>
                    <TabsTrigger value="onetime">{t('usage.oneTimePurchase')}</TabsTrigger>
                  </TabsList>
                  <TabsContent value="subscription" className="mt-4">
                    <SubscriptionPlans currentTier={subscriptionStatus?.tier} onSubscribeComplete={() => setPurchaseDialogOpen(false)} />
                  </TabsContent>
                  <TabsContent value="onetime" className="mt-4">
                    <CreditPackages onPurchaseComplete={() => setPurchaseDialogOpen(false)} />
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="mb-8">
            <Link to="/studio">
              <Button variant="ghost" size="sm" className="mb-4 -ml-2">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('usage.backToMyProjects', 'Back to My Projects')}
              </Button>
            </Link>
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">{t('usage.title')}</h1>
            <p className="text-muted-foreground text-lg">{t('usage.subtitle')}</p>
          </div>

          {/* Subscription status */}
          {!subscriptionLoading && subscriptionStatus && (
            <div className="mb-8">
              <div className={`bg-card/50 backdrop-blur-sm rounded-xl p-6 border ${
                subscriptionStatus.subscribed ? 'border-green-500/50 bg-green-500/5' : 'border-border/50'
              }`}>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold">{t('usage.subscriptionStatus')}</h3>
                      {subscriptionStatus.subscribed ? (
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">{t('subscription.active')}</Badge>
                      ) : (
                        <Badge variant="outline">{t('usage.noActiveSubscription')}</Badge>
                      )}
                    </div>
                    {subscriptionStatus.subscribed ? (
                      <div className="text-muted-foreground">
                        <p>
                          {t('subscription.plan')}: <span className="text-foreground font-medium">
                            {TIER_LABELS[subscriptionStatus.tier || ''] || subscriptionStatus.tier}
                          </span> ({subscriptionStatus.credits_per_month} {t('subscription.creditsPerMonth')})
                        </p>
                        {subscriptionStatus.subscription_end && (
                          <p className="text-sm">
                            {format(new Date(subscriptionStatus.subscription_end), "MMMM d, yyyy")}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">{t('usage.subscribeDesc')}</p>
                    )}
                  </div>
                  {subscriptionStatus.subscribed && (
                    <Button variant="outline" onClick={handleManageSubscription} disabled={portalLoading}>
                      <Settings className="w-4 h-4 mr-2" />
                      {portalLoading ? t('common.loading') : t('usage.manageSubscription')}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground">{t('usage.totalCreditsUsed')}</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalCreditsUsed}</p>
            </div>
            <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <Plus className="w-5 h-5 text-green-500" />
                </div>
                <span className="text-sm text-muted-foreground">{t('usage.totalCreditsAdded', 'Credits Added')}</span>
              </div>
              <p className="text-3xl font-bold text-green-500">+{stats.totalCreditsAdded}</p>
            </div>
            <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-secondary" />
                </div>
                <span className="text-sm text-muted-foreground">{t('usage.totalTransactions')}</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalTransactions}</p>
            </div>
          </div>

          {/* Table */}
          <div className="bg-card/30 backdrop-blur-sm rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-4 border-b border-border/50 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{t('usage.transactionLog')}</h2>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder={t('usage.allTypes')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('usage.allTypes')}</SelectItem>
                    <SelectItem value="purchases">Purchases & Subscriptions</SelectItem>
                    <SelectItem value="runway">Video (Runway)</SelectItem>
                    <SelectItem value="luma">Video (Luma)</SelectItem>
                    <SelectItem value="kling">Video (Kling)</SelectItem>
                    <SelectItem value="image">{t('usage.imageGeneration')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {logsLoading ? (
              <div className="p-8 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : transactions.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('usage.dateTime')}</TableHead>
                    <TableHead>{t('usage.type')}</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead className="text-right">Credits</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="font-medium">
                        {format(new Date(tx.created_at), "MMM d, yyyy 'at' h:mm a")}
                      </TableCell>
                      <TableCell>
                        {tx.type === 'debit' ? (
                          <Badge variant="outline" className={PROVIDER_COLORS[(tx as UsageLog).provider] || ""}>
                            {PROVIDER_LABELS[(tx as UsageLog).provider] || (tx as UsageLog).provider}
                          </Badge>
                        ) : (
                          <Badge className="bg-green-500/20 text-green-400 border border-green-500/30">
                            {TRANSACTION_TYPE_LABELS[(tx as CreditTransaction).transaction_type] || (tx as CreditTransaction).transaction_type}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {tx.type === 'debit' ? (
                          <span className="capitalize">{(tx as UsageLog).content_type}</span>
                        ) : (
                          <div>
                            <span>{(tx as CreditTransaction).description}</span>
                            {(tx as CreditTransaction).subscription_end && (
                              <span className="block text-xs text-muted-foreground">
                                Active until {format(new Date((tx as CreditTransaction).subscription_end!), "MMM d, yyyy")}
                              </span>
                            )}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {tx.type === 'debit' ? (
                          <span className="font-semibold text-destructive">-{(tx as UsageLog).credits_used}</span>
                        ) : (
                          <span className="font-semibold text-green-500">+{(tx as CreditTransaction).amount}</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="p-12 text-center">
                <Coins className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">{t('usage.noTransactions')}</h3>
                <p className="text-muted-foreground mb-6">{t('usage.noTransactionsDesc')}</p>
                <Link to="/studio">
                  <Button className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold">
                    {t('usage.goToStudio')}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
    </>
  );
};

export default UsageHistory;
