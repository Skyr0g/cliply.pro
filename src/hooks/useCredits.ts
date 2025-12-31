import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type CreditProvider = 'runway' | 'luma' | 'kling' | 'image';

export const CREDIT_COSTS: Record<CreditProvider, number> = {
  runway: 10,
  luma: 15,
  kling: 20,
  image: 5,
};

export const useCredits = () => {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCredits = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('user_credits')
        .select('balance')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        setBalance(data.balance);
        return data.balance;
      } else {
        // Create credits record if it doesn't exist
        const { data: newData, error: insertError } = await supabase
          .from('user_credits')
          .insert({ user_id: user.id, balance: 100 })
          .select('balance')
          .single();
        
        if (!insertError && newData) {
          setBalance(newData.balance);
          return newData.balance;
        }
      }
      return null;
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

      // Get current balance
      const { data: creditData, error: fetchError } = await supabase
        .from('user_credits')
        .select('balance')
        .eq('user_id', user.id)
        .single();

      if (fetchError || !creditData) {
        toast.error('Failed to fetch credits');
        return false;
      }

      if (creditData.balance < cost) {
        toast.error(`Insufficient credits. Need ${cost}, have ${creditData.balance}.`);
        return false;
      }

      // Deduct credits
      const newBalance = creditData.balance - cost;
      const { error: updateError } = await supabase
        .from('user_credits')
        .update({ balance: newBalance })
        .eq('user_id', user.id);

      if (updateError) {
        toast.error('Failed to deduct credits');
        return false;
      }

      // Log usage
      await supabase
        .from('usage_logs')
        .insert({
          user_id: user.id,
          provider,
          credits_used: cost,
          content_type: provider === 'image' ? 'image' : 'video',
          project_id: projectId || null,
        });

      setBalance(newBalance);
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
