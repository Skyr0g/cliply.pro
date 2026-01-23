import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface SocialProfile {
  id: string;
  name: string;
  description: string | null;
  color: string;
  getlate_profile_id: string | null;
  created_at: string;
  social_accounts?: Array<{
    id: string;
    platform: string;
    platform_username: string | null;
    profile_picture_url: string | null;
  }>;
}

export function useSocialProfiles() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<SocialProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfiles = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase.functions.invoke('getlate-profiles', {
        body: { action: 'list' },
      });

      if (fetchError) throw fetchError;
      setProfiles(data?.profiles || []);
    } catch (err) {
      console.error('Error fetching profiles:', err);
      setError('Failed to load profiles');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createProfile = async (name: string, options?: { description?: string; color?: string }) => {
    const { data, error } = await supabase.functions.invoke('getlate-profiles', {
      body: {
        action: 'create',
        name,
        description: options?.description,
        color: options?.color,
      },
    });

    if (error) throw error;
    await fetchProfiles();
    return data?.profile;
  };

  const updateProfile = async (profileId: string, updates: { name?: string; description?: string; color?: string }) => {
    const { data, error } = await supabase.functions.invoke('getlate-profiles', {
      body: {
        action: 'update',
        profileId,
        ...updates,
      },
    });

    if (error) throw error;
    await fetchProfiles();
    return data?.profile;
  };

  const deleteProfile = async (profileId: string) => {
    const { error } = await supabase.functions.invoke('getlate-profiles', {
      body: { action: 'delete', profileId },
    });

    if (error) throw error;
    await fetchProfiles();
  };

  const syncProfiles = async () => {
    const { data, error } = await supabase.functions.invoke('getlate-profiles', {
      body: { action: 'sync' },
    });

    if (error) throw error;
    await fetchProfiles();
    return data?.synced || 0;
  };

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  return {
    profiles,
    loading,
    error,
    refetch: fetchProfiles,
    createProfile,
    updateProfile,
    deleteProfile,
    syncProfiles,
  };
}
