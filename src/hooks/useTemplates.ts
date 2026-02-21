import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Template {
  id: string;
  name: string;
  description: string | null;
  category: string;
  format: string;
  content_type: string;
  thumbnail_url: string | null;
  preview_url: string | null;
  layout_data: any;
  placeholders: any[];
  animation_metadata: any;
  style: string | null;
  tags: string[];
  is_premium: boolean;
  is_featured: boolean;
  usage_count: number;
  created_at: string;
}

export interface TemplateFilters {
  category: string;
  format: string;
  style: string;
  content_type: string;
}

export const useTemplates = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchTemplates = useCallback(async (filters?: Partial<TemplateFilters>) => {
    setIsLoading(true);
    try {
      let query = supabase.from('templates').select('*').order('usage_count', { ascending: false });

      if (filters?.category && filters.category !== 'all') {
        query = query.eq('category', filters.category);
      }
      if (filters?.format && filters.format !== 'all') {
        query = query.eq('format', filters.format);
      }
      if (filters?.style && filters.style !== 'all') {
        query = query.eq('style', filters.style);
      }
      if (filters?.content_type && filters.content_type !== 'all') {
        query = query.eq('content_type', filters.content_type);
      }

      const { data, error } = await query;
      if (error) throw error;

      setTemplates((data || []) as unknown as Template[]);
    } catch (err) {
      console.error('Template fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getFeatured = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('templates')
        .select('*')
        .eq('is_featured', true)
        .order('usage_count', { ascending: false })
        .limit(6);
      return (data || []) as unknown as Template[];
    } catch {
      return [];
    }
  }, []);

  return { templates, isLoading, fetchTemplates, getFeatured };
};
