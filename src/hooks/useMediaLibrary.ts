import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface MediaAsset {
  id: string | number;
  type: 'image' | 'video';
  url: string;
  thumbnail: string;
  width: number;
  height: number;
  duration?: number;
  source: 'pexels';
}

export interface MediaFilters {
  query: string;
  type: 'image' | 'video';
  orientation: 'landscape' | 'portrait' | 'square';
  category: string;
}

const CATEGORIES = [
  'business', 'technology', 'motivation', 'finance', 'lifestyle',
  'AI', 'trending', 'backgrounds', 'nature', 'fitness',
  'food', 'travel', 'fashion', 'education', 'minimal'
];

export const useMediaLibrary = () => {
  const { user } = useAuth();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(0);

  const searchMedia = useCallback(async (filters: MediaFilters) => {
    if (!user) return;
    setIsLoading(true);

    try {
      const query = filters.category && filters.category !== 'all'
        ? `${filters.category} ${filters.query}`.trim()
        : filters.query || 'trending';

      const pexelsOrientation = filters.orientation === 'square' ? 'landscape' : filters.orientation;

      const { data, error } = await supabase.functions.invoke('pexels-search', {
        body: {
          query,
          perPage: 15,
          orientation: pexelsOrientation,
          type: filters.type === 'image' ? 'photo' : 'video',
        },
      });

      if (error) throw error;

      const results: MediaAsset[] = (data.results || []).map((r: any) => ({
        id: r.id,
        type: filters.type,
        url: r.url,
        thumbnail: r.thumbnail || r.url,
        width: r.width,
        height: r.height,
        duration: r.duration,
        source: 'pexels' as const,
      }));

      setAssets(results);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Media search error:', err);
      setAssets([]);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const trackUsage = useCallback(async (asset: MediaAsset, context: string = 'editor') => {
    if (!user) return;
    try {
      await supabase.from('media_usage_stats').insert({
        asset_type: `pexels_${asset.type}`,
        asset_id: String(asset.id),
        user_id: user.id,
        usage_context: context,
      });
    } catch (err) {
      console.error('Usage tracking error:', err);
    }
  }, [user]);

  return { assets, isLoading, total, searchMedia, trackUsage, CATEGORIES };
};
