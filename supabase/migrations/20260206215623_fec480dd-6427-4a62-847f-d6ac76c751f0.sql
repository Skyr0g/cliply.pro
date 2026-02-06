
-- ============================================
-- HYBRID LONG-VIDEO GENERATION SYSTEM
-- Tables for video compositions and segments
-- ============================================

-- Table for video compositions (long videos built from segments)
CREATE TABLE public.video_compositions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  script TEXT NOT NULL,
  total_duration INTEGER NOT NULL DEFAULT 60,
  status TEXT NOT NULL DEFAULT 'draft',
  shotstack_render_id TEXT,
  final_video_url TEXT,
  audio_url TEXT,
  voice_id TEXT DEFAULT 'EXAVITQu4vr4xnSDxMaL',
  caption_config JSONB DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table for individual segments within a composition
CREATE TABLE public.video_segments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  composition_id UUID NOT NULL REFERENCES public.video_compositions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  segment_index INTEGER NOT NULL,
  text TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 5,
  media_type TEXT NOT NULL DEFAULT 'stock',
  media_query TEXT,
  media_url TEXT,
  thumbnail_url TEXT,
  ai_provider TEXT,
  ai_task_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(composition_id, segment_index)
);

-- Enable Row Level Security
ALTER TABLE public.video_compositions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_segments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for video_compositions
CREATE POLICY "Users can view their own compositions"
  ON public.video_compositions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own compositions"
  ON public.video_compositions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own compositions"
  ON public.video_compositions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own compositions"
  ON public.video_compositions FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for video_segments
CREATE POLICY "Users can view their own segments"
  ON public.video_segments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own segments"
  ON public.video_segments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own segments"
  ON public.video_segments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own segments"
  ON public.video_segments FOR DELETE
  USING (auth.uid() = user_id);

-- Triggers for automatic updated_at
CREATE TRIGGER update_video_compositions_updated_at
  BEFORE UPDATE ON public.video_compositions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_video_segments_updated_at
  BEFORE UPDATE ON public.video_segments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes for performance
CREATE INDEX idx_video_compositions_user_id ON public.video_compositions(user_id);
CREATE INDEX idx_video_compositions_status ON public.video_compositions(status);
CREATE INDEX idx_video_segments_composition_id ON public.video_segments(composition_id);
CREATE INDEX idx_video_segments_status ON public.video_segments(status);
