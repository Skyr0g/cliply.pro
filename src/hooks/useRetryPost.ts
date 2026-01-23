import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export function useRetryPost() {
  const [retrying, setRetrying] = useState<string | null>(null);

  const retryPost = async (postId: string, getlatePostId?: string | null) => {
    setRetrying(postId);
    
    try {
      const { data, error } = await supabase.functions.invoke('getlate-retry', {
        body: { 
          postId,
          getlatePostId 
        },
      });

      if (error) throw error;

      toast({
        title: 'Retry initiated',
        description: 'Post is being retried. Check status shortly.',
      });

      return data;
    } catch (err) {
      console.error('Retry error:', err);
      toast({
        title: 'Retry failed',
        description: err instanceof Error ? err.message : 'Failed to retry post',
        variant: 'destructive',
      });
      throw err;
    } finally {
      setRetrying(null);
    }
  };

  return {
    retryPost,
    retrying,
    isRetrying: (postId: string) => retrying === postId,
  };
}
