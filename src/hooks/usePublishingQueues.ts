import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface PublishingQueue {
  id: string;
  name: string;
  description: string | null;
  time_slots: Array<{ dayOfWeek: number; hour: number; minute: number }>;
  timezone: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function usePublishingQueues() {
  const { user } = useAuth();
  const [queues, setQueues] = useState<PublishingQueue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQueues = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase.functions.invoke('getlate-queues', {
        body: { action: 'list' },
      });

      if (fetchError) throw fetchError;
      setQueues(data?.queues || []);
    } catch (err) {
      console.error('Error fetching queues:', err);
      setError('Failed to load queues');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createQueue = async (
    name: string,
    timeSlots: Array<{ dayOfWeek: number; hour: number; minute: number }>,
    options?: { description?: string; timezone?: string }
  ) => {
    const { data, error } = await supabase.functions.invoke('getlate-queues', {
      body: {
        action: 'create',
        name,
        timeSlots,
        description: options?.description,
        timezone: options?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    });

    if (error) throw error;
    await fetchQueues();
    return data?.queue;
  };

  const updateQueue = async (queueId: string, updates: Partial<Omit<PublishingQueue, 'id' | 'created_at' | 'updated_at'>>) => {
    const { data, error } = await supabase.functions.invoke('getlate-queues', {
      body: {
        action: 'update',
        queueId,
        ...updates,
        timeSlots: updates.time_slots,
        isActive: updates.is_active,
      },
    });

    if (error) throw error;
    await fetchQueues();
    return data?.queue;
  };

  const deleteQueue = async (queueId: string) => {
    const { error } = await supabase.functions.invoke('getlate-queues', {
      body: { action: 'delete', queueId },
    });

    if (error) throw error;
    await fetchQueues();
  };

  const getNextSlot = async (queueId: string): Promise<Date | null> => {
    const { data, error } = await supabase.functions.invoke('getlate-queues', {
      body: { action: 'next-slot', queueId },
    });

    if (error) throw error;
    return data?.nextSlot ? new Date(data.nextSlot) : null;
  };

  useEffect(() => {
    fetchQueues();
  }, [fetchQueues]);

  return {
    queues,
    loading,
    error,
    refetch: fetchQueues,
    createQueue,
    updateQueue,
    deleteQueue,
    getNextSlot,
  };
}
