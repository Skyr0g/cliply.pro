
-- =============================================
-- Templates & Media Library Schema
-- =============================================

-- 1. Templates table
CREATE TABLE public.templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'general',
  format TEXT NOT NULL DEFAULT '9:16', -- 9:16, 1:1, 16:9
  content_type TEXT NOT NULL DEFAULT 'video', -- video, image
  thumbnail_url TEXT,
  preview_url TEXT,
  
  -- Template structure
  layout_data JSONB NOT NULL DEFAULT '{}'::jsonb, -- placeholders, positions, animations
  placeholders JSONB NOT NULL DEFAULT '[]'::jsonb, -- [{type: 'text', name: 'hook', default: '...'}, {type: 'media', name: 'background'}]
  animation_metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Metadata
  style TEXT DEFAULT 'cinematic', -- cinematic, minimal, cartoon, etc.
  tags TEXT[] DEFAULT '{}'::TEXT[],
  is_premium BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  usage_count INTEGER NOT NULL DEFAULT 0,
  
  -- Creator (null = system template)
  creator_id UUID,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

-- Templates are publicly readable
CREATE POLICY "Templates are viewable by everyone"
  ON public.templates FOR SELECT
  USING (true);

-- Only system can manage templates (via service role)
CREATE POLICY "Templates cannot be inserted by users"
  ON public.templates FOR INSERT
  WITH CHECK (false);

CREATE POLICY "Templates cannot be updated by users"
  ON public.templates FOR UPDATE
  USING (false);

CREATE POLICY "Templates cannot be deleted by users"
  ON public.templates FOR DELETE
  USING (false);

-- 2. Add visibility fields to projects
ALTER TABLE public.projects
  ADD COLUMN is_public BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN author_name TEXT,
  ADD COLUMN moderation_status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, rejected, flagged
  ADD COLUMN like_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN save_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN view_count INTEGER NOT NULL DEFAULT 0;

-- Update projects RLS to allow public viewing of approved public projects
CREATE POLICY "Anyone can view approved public projects"
  ON public.projects FOR SELECT
  USING (is_public = true AND moderation_status = 'approved');

-- 3. Project likes
CREATE TABLE public.project_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(project_id, user_id)
);

ALTER TABLE public.project_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view likes on public projects"
  ON public.project_likes FOR SELECT
  USING (true);

CREATE POLICY "Users can like projects"
  ON public.project_likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike projects"
  ON public.project_likes FOR DELETE
  USING (auth.uid() = user_id);

-- 4. Project saves (inspiration)
CREATE TABLE public.project_saves (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(project_id, user_id)
);

ALTER TABLE public.project_saves ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own saves"
  ON public.project_saves FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can save projects"
  ON public.project_saves FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unsave projects"
  ON public.project_saves FOR DELETE
  USING (auth.uid() = user_id);

-- 5. Project reports (moderation)
CREATE TABLE public.project_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL,
  reason TEXT NOT NULL, -- inappropriate, copyright, spam, other
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, reviewed, resolved, dismissed
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.project_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can submit reports"
  ON public.project_reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Users can view their own reports"
  ON public.project_reports FOR SELECT
  USING (auth.uid() = reporter_id);

-- 6. Media usage tracking (for popularity ranking)
CREATE TABLE public.media_usage_stats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  asset_type TEXT NOT NULL, -- pexels_image, pexels_video, template
  asset_id TEXT NOT NULL, -- external ID (pexels ID or template ID)
  user_id UUID NOT NULL,
  usage_context TEXT DEFAULT 'editor', -- editor, project
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.media_usage_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can track their own usage"
  ON public.media_usage_stats FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usage stats are viewable for ranking"
  ON public.media_usage_stats FOR SELECT
  USING (true);

-- 7. Indexes for performance
CREATE INDEX idx_templates_category ON public.templates(category);
CREATE INDEX idx_templates_format ON public.templates(format);
CREATE INDEX idx_templates_style ON public.templates(style);
CREATE INDEX idx_templates_featured ON public.templates(is_featured) WHERE is_featured = true;
CREATE INDEX idx_templates_usage ON public.templates(usage_count DESC);

CREATE INDEX idx_projects_public ON public.projects(is_public, moderation_status) WHERE is_public = true;
CREATE INDEX idx_projects_like_count ON public.projects(like_count DESC) WHERE is_public = true;
CREATE INDEX idx_projects_view_count ON public.projects(view_count DESC) WHERE is_public = true;

CREATE INDEX idx_project_likes_project ON public.project_likes(project_id);
CREATE INDEX idx_project_likes_user ON public.project_likes(user_id);

CREATE INDEX idx_project_saves_user ON public.project_saves(user_id);

CREATE INDEX idx_media_usage_asset ON public.media_usage_stats(asset_id, asset_type);
CREATE INDEX idx_media_usage_created ON public.media_usage_stats(created_at DESC);

-- 8. Function to increment/decrement like count
CREATE OR REPLACE FUNCTION public.handle_project_like()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.projects SET like_count = like_count + 1 WHERE id = NEW.project_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.projects SET like_count = GREATEST(like_count - 1, 0) WHERE id = OLD.project_id;
    RETURN OLD;
  END IF;
END;
$$;

CREATE TRIGGER on_project_like
AFTER INSERT OR DELETE ON public.project_likes
FOR EACH ROW EXECUTE FUNCTION public.handle_project_like();

-- 9. Function to increment/decrement save count
CREATE OR REPLACE FUNCTION public.handle_project_save()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.projects SET save_count = save_count + 1 WHERE id = NEW.project_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.projects SET save_count = GREATEST(save_count - 1, 0) WHERE id = OLD.project_id;
    RETURN OLD;
  END IF;
END;
$$;

CREATE TRIGGER on_project_save
AFTER INSERT OR DELETE ON public.project_saves
FOR EACH ROW EXECUTE FUNCTION public.handle_project_save();

-- 10. Trigger for templates updated_at
CREATE TRIGGER update_templates_updated_at
BEFORE UPDATE ON public.templates
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
