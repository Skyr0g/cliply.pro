import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface FollowerStat {
  id: string;
  accountId: string;
  platform: string;
  followerCount: number;
  followingCount?: number;
  postsCount?: number;
  recordedAt: string;
  change?: number; // Calculated change from previous
  changePercent?: number;
}

export interface AccountFollowerHistory {
  accountId: string;
  platform: string;
  username: string;
  currentFollowers: number;
  history: Array<{
    date: string;
    count: number;
  }>;
  growth: {
    daily: number;
    weekly: number;
    monthly: number;
  };
}

export function useFollowerStats() {
  const { user } = useAuth();
  const [stats, setStats] = useState<FollowerStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requiresAddon, setRequiresAddon] = useState(false);

  const fetchStats = useCallback(async (accountId?: string) => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setRequiresAddon(false);

    try {
      const params = accountId ? `?accountId=${accountId}` : '';
      const { data, error: fetchError } = await supabase.functions.invoke(`getlate-follower-stats${params}`);

      if (fetchError) {
        // Check if this is an add-on required error
        const errorText = await fetchError.context?.json?.().catch(() => null);
        if (errorText?.requiresAddon) {
          setRequiresAddon(true);
          setStats([]);
          return;
        }
        throw fetchError;
      }

      // Check for addon requirement in response
      if (data?.requiresAddon) {
        setRequiresAddon(true);
        setStats([]);
        return;
      }

      const fetchedStats = data?.stats || [];
      setStats(fetchedStats.map((stat: any) => ({
        id: stat.id || `${stat.accountId}-${stat.recordedAt}`,
        accountId: stat.accountId,
        platform: stat.platform,
        followerCount: stat.followerCount || stat.followers || 0,
        followingCount: stat.followingCount || stat.following,
        postsCount: stat.postsCount || stat.posts,
        recordedAt: stat.recordedAt || stat.timestamp || new Date().toISOString(),
      })));
    } catch (err: any) {
      console.error('Error fetching follower stats:', err);
      // Check error message for addon requirement
      const errorMessage = err?.message || '';
      if (errorMessage.includes('Analytics add-on') || errorMessage.includes('requiresAddon')) {
        setRequiresAddon(true);
      } else {
        setError('Nie udało się pobrać statystyk');
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getAccountHistory = async (accountId: string): Promise<AccountFollowerHistory | null> => {
    try {
      // Fetch from local database for historical data
      // Use social_accounts_safe view to avoid exposing tokens
      const { data, error } = await supabase
        .from('follower_stats')
        .select('*, social_account:social_accounts_safe(platform, platform_username)')
        .eq('social_account_id', accountId)
        .order('recorded_at', { ascending: false })
        .limit(90); // Last 90 days

      if (error) throw error;
      if (!data || data.length === 0) return null;

      const account = data[0].social_account as any;
      const history = data.map((row: any) => ({
        date: row.recorded_at,
        count: row.follower_count,
      })).reverse();

      const currentFollowers = data[0].follower_count;
      const dayAgo = data.find((_, i) => i >= 1)?.follower_count || currentFollowers;
      const weekAgo = data.find((_, i) => i >= 7)?.follower_count || currentFollowers;
      const monthAgo = data.find((_, i) => i >= 30)?.follower_count || currentFollowers;

      return {
        accountId,
        platform: account?.platform || 'unknown',
        username: account?.platform_username || 'Unknown',
        currentFollowers,
        history,
        growth: {
          daily: currentFollowers - dayAgo,
          weekly: currentFollowers - weekAgo,
          monthly: currentFollowers - monthAgo,
        },
      };
    } catch (err) {
      console.error('Error fetching account history:', err);
      return null;
    }
  };

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    requiresAddon,
    refetch: fetchStats,
    getAccountHistory,
  };
}
