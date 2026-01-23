-- Create publishing_queues table for queue-based scheduling
CREATE TABLE public.publishing_queues (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  time_slots JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of {dayOfWeek: 0-6, hour: 0-23, minute: 0-59}
  timezone TEXT NOT NULL DEFAULT 'UTC',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create social_profiles table for multi-brand management
CREATE TABLE public.social_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#6366f1', -- Brand color for UI
  getlate_profile_id TEXT, -- ID from getlate.dev
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add profile_id to social_accounts for multi-brand support
ALTER TABLE public.social_accounts 
ADD COLUMN profile_id UUID REFERENCES public.social_profiles(id) ON DELETE SET NULL;

-- Add queue_id to scheduled_posts for queue-based scheduling
ALTER TABLE public.scheduled_posts 
ADD COLUMN queue_id UUID REFERENCES public.publishing_queues(id) ON DELETE SET NULL;

-- Add getlate_post_id to scheduled_posts for tracking
ALTER TABLE public.scheduled_posts 
ADD COLUMN getlate_post_id TEXT;

-- Create follower_stats table for historical follower tracking
CREATE TABLE public.follower_stats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  social_account_id UUID NOT NULL REFERENCES public.social_accounts(id) ON DELETE CASCADE,
  follower_count INTEGER NOT NULL DEFAULT 0,
  following_count INTEGER,
  posts_count INTEGER,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for efficient follower stats queries
CREATE INDEX idx_follower_stats_account_date ON public.follower_stats(social_account_id, recorded_at DESC);

-- Enable RLS on all new tables
ALTER TABLE public.publishing_queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follower_stats ENABLE ROW LEVEL SECURITY;

-- RLS policies for publishing_queues
CREATE POLICY "Users can view their own queues" ON public.publishing_queues FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own queues" ON public.publishing_queues FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own queues" ON public.publishing_queues FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own queues" ON public.publishing_queues FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for social_profiles
CREATE POLICY "Users can view their own profiles" ON public.social_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own profiles" ON public.social_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profiles" ON public.social_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own profiles" ON public.social_profiles FOR DELETE USING (auth.uid() = user_id);

-- RLS policies for follower_stats
CREATE POLICY "Users can view their own follower stats" ON public.follower_stats FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own follower stats" ON public.follower_stats FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Triggers for updated_at
CREATE TRIGGER update_publishing_queues_updated_at BEFORE UPDATE ON public.publishing_queues FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_social_profiles_updated_at BEFORE UPDATE ON public.social_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();