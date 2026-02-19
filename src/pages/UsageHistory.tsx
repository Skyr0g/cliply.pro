import { useEffect, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Sparkles, LogOut, ArrowLeft, Coins, TrendingDown, Calendar, Filter, CreditCard, Plus, Settings } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { CreditsDisplay } from "@/components/studio/CreditsDisplay";
import { CreditPackages } from "@/components/credits/CreditPackages";
import { SubscriptionPlans } from "@/components/credits/SubscriptionPlans";

interface UsageLog {
  id: string;
  provider: string;
  content_type: string;
  credits_used: number;
  created_at: string;
  project_id: string | null;
}

interface UsageStats {
  totalCreditsUsed: number;
  totalTransactions: number;
  averagePerTransaction: number;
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

const TIER_LABELS: Record<string, string> = {
  basic: "Basic",
  pro: "Pro",
  unlimited: "Unlimited",
};

const UsageHistory = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [usageLogs, setUsageLogs] = useState<UsageLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);
  const [stats, setStats] = useState<UsageStats>({
    totalCreditsUsed: 0,
    totalTransactions: 0,
    averagePerTransaction: 0,
  });

  // Handle payment success redirect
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
      // Refresh subscription status
      checkSubscriptionStatus();
    }
  }, [searchParams, setSearchParams]);

  // Check subscription status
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
    if (user) {
      checkSubscriptionStatus();
    }
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const loadUsageLogs = async () => {
      if (!user) return;

      let query = supabase
        .from("usage_logs")
        .select("*")
        .order("created_at", { ascending: false });

      if (filter !== "all") {
        query = query.eq("provider", filter);
      }

      const { data, error } = await query;

      if (!error && data) {
        setUsageLogs(data);
        
        // Calculate stats
        const totalCreditsUsed = data.reduce((sum, log) => sum + log.credits_used, 0);
        const totalTransactions = data.length;
        const averagePerTransaction = totalTransactions > 0 
          ? Math.round(totalCreditsUsed / totalTransactions) 
          : 0;
        
        setStats({
          totalCreditsUsed,
          totalTransactions,
          averagePerTransaction,
        });
      }
      setLogsLoading(false);
    };

    if (user) {
      loadUsageLogs();
    }
  }, [user, filter]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleManageSubscription = async () => {
    try {
      setPortalLoading(true);
      const { data, error } = await supabase.functions.invoke('customer-portal');
      
      if (error) throw error;
      
      if (data?.url) {
        window.open(data.url, '_blank');
      }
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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-background" />
            </div>
            <span className="text-xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
              Reely.ai
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <CreditsDisplay />
            <Dialog open={purchaseDialogOpen} onOpenChange={setPurchaseDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/35 hover:shadow-primary/60 transition-all hover:brightness-110"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Buy Credits</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Get More Credits
                  </DialogTitle>
                  <DialogDescription>
                    Choose a subscription for recurring credits or buy a one-time package
                  </DialogDescription>
                </DialogHeader>
                <Tabs defaultValue="subscription" className="mt-4">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="subscription">Monthly Plans</TabsTrigger>
                    <TabsTrigger value="onetime">One-Time Purchase</TabsTrigger>
                  </TabsList>
                  <TabsContent value="subscription" className="mt-4">
                    <SubscriptionPlans 
                      currentTier={subscriptionStatus?.tier}
                      onSubscribeComplete={() => setPurchaseDialogOpen(false)} 
                    />
                  </TabsContent>
                  <TabsContent value="onetime" className="mt-4">
                    <CreditPackages onPurchaseComplete={() => setPurchaseDialogOpen(false)} />
                  </TabsContent>
                </Tabs>
              </DialogContent>
            </Dialog>
            <span className="text-sm text-muted-foreground hidden sm:block">
              {user.email}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Back button and title */}
          <div className="mb-8">
            <Link to="/dashboard">
              <Button variant="ghost" size="sm" className="mb-4 -ml-2">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
              Usage History
            </h1>
            <p className="text-muted-foreground text-lg">
              Track your credit usage and manage your subscription
            </p>
          </div>

          {/* Subscription status card */}
          {!subscriptionLoading && subscriptionStatus && (
            <div className="mb-8">
              <div className={`bg-card/50 backdrop-blur-sm rounded-xl p-6 border ${
                subscriptionStatus.subscribed 
                  ? 'border-green-500/50 bg-green-500/5' 
                  : 'border-border/50'
              }`}>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold">Subscription Status</h3>
                      {subscriptionStatus.subscribed ? (
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="outline">No Active Subscription</Badge>
                      )}
                    </div>
                    {subscriptionStatus.subscribed ? (
                      <div className="text-muted-foreground">
                        <p>
                          Plan: <span className="text-foreground font-medium">
                            {TIER_LABELS[subscriptionStatus.tier || ''] || subscriptionStatus.tier}
                          </span> ({subscriptionStatus.credits_per_month} credits/month)
                        </p>
                        {subscriptionStatus.subscription_end && (
                          <p className="text-sm">
                            Renews: {format(new Date(subscriptionStatus.subscription_end), "MMMM d, yyyy")}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">
                        Subscribe to a monthly plan and get recurring credits automatically
                      </p>
                    )}
                  </div>
                  {subscriptionStatus.subscribed && (
                    <Button 
                      variant="outline" 
                      onClick={handleManageSubscription}
                      disabled={portalLoading}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      {portalLoading ? 'Loading...' : 'Manage Subscription'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Stats cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground">Total Credits Used</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalCreditsUsed}</p>
            </div>

            <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-secondary" />
                </div>
                <span className="text-sm text-muted-foreground">Total Transactions</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalTransactions}</p>
            </div>

            <div className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border/50">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                  <Coins className="w-5 h-5 text-accent" />
                </div>
                <span className="text-sm text-muted-foreground">Avg. per Transaction</span>
              </div>
              <p className="text-3xl font-bold">{stats.averagePerTransaction}</p>
            </div>
          </div>

          {/* Filter and table */}
          <div className="bg-card/30 backdrop-blur-sm rounded-2xl border border-border/50 overflow-hidden">
            <div className="p-4 border-b border-border/50 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Transaction Log</h2>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="runway">Video Generation</SelectItem>
                    <SelectItem value="luma">Video Generation</SelectItem>
                    <SelectItem value="kling">Video Generation</SelectItem>
                    <SelectItem value="image">Image Generation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {logsLoading ? (
              <div className="p-8 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : usageLogs.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Credits Used</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usageLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium">
                        {format(new Date(log.created_at), "MMM d, yyyy 'at' h:mm a")}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={PROVIDER_COLORS[log.provider] || ""}
                        >
                          {PROVIDER_LABELS[log.provider] || log.provider}
                        </Badge>
                      </TableCell>
                      <TableCell className="capitalize">{log.content_type}</TableCell>
                      <TableCell className="text-right">
                        <span className="font-semibold text-destructive">-{log.credits_used}</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="p-12 text-center">
                <Coins className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No transactions yet</h3>
                <p className="text-muted-foreground mb-6">
                  Your usage history will appear here once you start generating content
                </p>
                <Link to="/studio">
                  <Button className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold">
                    Go to Studio
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default UsageHistory;
