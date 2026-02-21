import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface PublicProject {
  id: string;
  name: string;
  prompt: string;
  content_type: 'image' | 'video';
  result_url: string | null;
  thumbnail_url: string | null;
  author_name: string | null;
  like_count: number;
  save_count: number;
  view_count: number;
  created_at: string;
  is_liked?: boolean;
  is_saved?: boolean;
}

export const usePublicGallery = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [savedProjects, setSavedProjects] = useState<PublicProject[]>([]);

  const fetchPublicProjects = useCallback(async (sort: 'trending' | 'latest' | 'popular' = 'trending') => {
    setIsLoading(true);
    try {
      let query = supabase
        .from('projects')
        .select('id, name, prompt, content_type, result_url, thumbnail_url, author_name, like_count, save_count, view_count, created_at')
        .eq('is_public', true)
        .eq('moderation_status', 'approved')
        .not('result_url', 'is', null);

      if (sort === 'trending') {
        query = query.order('view_count', { ascending: false }).limit(20);
      } else if (sort === 'popular') {
        query = query.order('like_count', { ascending: false }).limit(20);
      } else {
        query = query.order('created_at', { ascending: false }).limit(20);
      }

      const { data, error } = await query;
      if (error) throw error;

      let projectList = (data || []) as PublicProject[];

      // Check likes/saves for logged-in user
      if (user && projectList.length > 0) {
        const projectIds = projectList.map(p => p.id);

        const [likesRes, savesRes] = await Promise.all([
          supabase.from('project_likes').select('project_id').eq('user_id', user.id).in('project_id', projectIds),
          supabase.from('project_saves').select('project_id').eq('user_id', user.id).in('project_id', projectIds),
        ]);

        const likedIds = new Set((likesRes.data || []).map(l => l.project_id));
        const savedIds = new Set((savesRes.data || []).map(s => s.project_id));

        projectList = projectList.map(p => ({
          ...p,
          is_liked: likedIds.has(p.id),
          is_saved: savedIds.has(p.id),
        }));
      }

      setProjects(projectList);
    } catch (err) {
      console.error('Gallery fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const toggleLike = useCallback(async (projectId: string) => {
    if (!user) { toast.error('Sign in to like projects'); return; }

    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    try {
      if (project.is_liked) {
        await supabase.from('project_likes').delete().eq('project_id', projectId).eq('user_id', user.id);
      } else {
        await supabase.from('project_likes').insert({ project_id: projectId, user_id: user.id });
      }

      setProjects(prev => prev.map(p =>
        p.id === projectId
          ? { ...p, is_liked: !p.is_liked, like_count: p.is_liked ? p.like_count - 1 : p.like_count + 1 }
          : p
      ));
    } catch (err) {
      console.error('Like error:', err);
    }
  }, [user, projects]);

  const toggleSave = useCallback(async (projectId: string) => {
    if (!user) { toast.error('Sign in to save projects'); return; }

    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    try {
      if (project.is_saved) {
        await supabase.from('project_saves').delete().eq('project_id', projectId).eq('user_id', user.id);
      } else {
        await supabase.from('project_saves').insert({ project_id: projectId, user_id: user.id });
      }

      setProjects(prev => prev.map(p =>
        p.id === projectId
          ? { ...p, is_saved: !p.is_saved, save_count: p.is_saved ? p.save_count - 1 : p.save_count + 1 }
          : p
      ));
      toast.success(project.is_saved ? 'Removed from saved' : 'Saved for inspiration');
    } catch (err) {
      console.error('Save error:', err);
    }
  }, [user, projects]);

  const reportProject = useCallback(async (projectId: string, reason: string, description?: string) => {
    if (!user) { toast.error('Sign in to report'); return; }

    try {
      await supabase.from('project_reports').insert({
        project_id: projectId,
        reporter_id: user.id,
        reason,
        description,
      });
      toast.success('Report submitted. Thank you for helping keep the community safe.');
    } catch (err) {
      console.error('Report error:', err);
      toast.error('Failed to submit report');
    }
  }, [user]);

  const makeProjectPublic = useCallback(async (projectId: string, authorName: string) => {
    if (!user) return;

    try {
      // Trigger AI moderation
      const { data: modResult, error: modError } = await supabase.functions.invoke('moderate-content', {
        body: { projectId },
      });

      if (modError) throw modError;

      const status = modResult?.approved ? 'approved' : 'pending';

      await supabase
        .from('projects')
        .update({ is_public: true, author_name: authorName, moderation_status: status })
        .eq('id', projectId)
        .eq('user_id', user.id);

      if (status === 'approved') {
        toast.success('Project is now public in the gallery!');
      } else {
        toast.info('Project submitted for review. It will appear in the gallery once approved.');
      }
    } catch (err) {
      console.error('Make public error:', err);
      toast.error('Failed to make project public');
    }
  }, [user]);

  const makeProjectPrivate = useCallback(async (projectId: string) => {
    if (!user) return;
    try {
      await supabase
        .from('projects')
        .update({ is_public: false, moderation_status: 'pending' })
        .eq('id', projectId)
        .eq('user_id', user.id);
      toast.success('Project is now private');
    } catch (err) {
      console.error('Make private error:', err);
    }
  }, [user]);

  const fetchSavedProjects = useCallback(async () => {
    if (!user) return;
    try {
      const { data: saves } = await supabase
        .from('project_saves')
        .select('project_id')
        .eq('user_id', user.id);

      if (!saves?.length) { setSavedProjects([]); return; }

      const ids = saves.map(s => s.project_id);
      const { data } = await supabase
        .from('projects')
        .select('id, name, prompt, content_type, result_url, thumbnail_url, author_name, like_count, save_count, view_count, created_at')
        .in('id', ids)
        .eq('is_public', true);

      setSavedProjects((data || []).map(p => ({ ...p, is_saved: true })) as PublicProject[]);
    } catch (err) {
      console.error('Fetch saved error:', err);
    }
  }, [user]);

  return {
    projects, isLoading, savedProjects,
    fetchPublicProjects, toggleLike, toggleSave,
    reportProject, makeProjectPublic, makeProjectPrivate,
    fetchSavedProjects,
  };
};
