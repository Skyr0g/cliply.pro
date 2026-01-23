import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface GetlateAccount {
  id: string;
  platform: 'instagram' | 'tiktok' | 'facebook' | 'youtube' | 'twitter' | 'linkedin' | 'pinterest' | 'threads';
  username: string;
  displayName?: string;
  profilePictureUrl?: string;
  isActive: boolean;
}

export function useGetlateAccounts() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<GetlateAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase.functions.invoke('getlate-accounts');

      if (fetchError) {
        throw fetchError;
      }

      if (data?.accounts) {
        // Map getlate accounts to our format
        const mappedAccounts: GetlateAccount[] = data.accounts.map((acc: any) => ({
          id: acc.id || acc.accountId,
          platform: acc.platform?.toLowerCase() || 'unknown',
          username: acc.username || acc.handle || acc.name || acc.id,
          displayName: acc.displayName || acc.name,
          profilePictureUrl: acc.profilePictureUrl || acc.avatarUrl || acc.avatar,
          isActive: acc.isActive !== false,
        }));
        setAccounts(mappedAccounts);
      } else {
        setAccounts([]);
      }
    } catch (err) {
      console.error('Error fetching getlate accounts:', err);
      setError('Failed to load connected accounts');
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  return {
    accounts,
    loading,
    error,
    refetch: fetchAccounts,
  };
}
