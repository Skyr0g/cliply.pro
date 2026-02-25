import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type CreditProvider = 'runway' | 'luma' | 'kling' | 'seedance' | 'image';

export const CREDIT_COSTS: Record<CreditProvider, number> = {
  runway: 10,
  luma: 15,
  kling: 20,
  seedance: 15,
  image: 1, // Standard tier; actual cost determined server-side by tier
};

export const useCredits = () => {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCredits = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      // Use the secure database function to get balance
      const { data, error } = await supabase.rpc('get_credit_balance');

      if (error) throw error;
      
      const creditBalance = data as number | null;
      setBalance(creditBalance ?? 0);
      return creditBalance ?? 0;
    } catch (error) {
      console.error('Failed to fetch credits:', error);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const checkCredits = useCallback(async (provider: CreditProvider): Promise<boolean> => {
    const currentBalance = await fetchCredits();
    const cost = CREDIT_COSTS[provider];
    
    if (currentBalance === null) {
      toast.error('Unable to check credits');
      return false;
    }
    
    if (currentBalance < cost) {
      toast.error(`Insufficient credits. You need ${cost} credits for ${provider}, but have ${currentBalance}.`);
      return false;
    }
    
    return true;
  }, [fetchCredits]);

  const deductCredits = useCallback(async (
    provider: CreditProvider,
    projectId?: string
  ): Promise<boolean> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Not authenticated');
        return false;
      }

      const cost = CREDIT_COSTS[provider];
      const contentType = provider === 'image' ? 'image' : 'video';

      // Use the atomic database function to deduct credits
      const { data, error } = await supabase.rpc('deduct_credits', {
        p_provider: provider,
        p_cost: cost,
        p_project_id: projectId || null,
        p_content_type: contentType,
      });

      if (error) {
        console.error('Credit deduction error:', error);
        toast.error('Failed to process credits');
        return false;
      }

      // The function returns a table with success, new_balance, message
      const result = data as Array<{ success: boolean; new_balance: number; message: string }>;
      
      if (!result || result.length === 0) {
        toast.error('Failed to process credits');
        return false;
      }

      const { success, new_balance, message } = result[0];

      if (!success) {
        toast.error(message);
        return false;
      }

      setBalance(new_balance);
      return true;
    } catch (error) {
      console.error('Failed to deduct credits:', error);
      toast.error('Failed to process credits');
      return false;
    }
  }, []);

  useEffect(() => {
    fetchCredits();
  }, [fetchCredits]);

  return {
    balance,
    loading,
    checkCredits,
    deductCredits,
    refetch: fetchCredits,
  };
};
