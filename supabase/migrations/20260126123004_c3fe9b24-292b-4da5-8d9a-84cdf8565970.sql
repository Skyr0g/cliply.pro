-- Fix SECURITY DEFINER view warning by using RLS instead of auth.uid() in view
-- Drop the current view
DROP VIEW IF EXISTS public.social_accounts_safe;

-- Create a simple view without the WHERE clause (RLS will handle access control)
CREATE VIEW public.social_accounts_safe AS
SELECT 
  id,
  user_id,
  platform,
  platform_user_id,
  platform_username,
  profile_id,
  profile_picture_url,
  token_expires_at,
  created_at,
  updated_at
FROM public.social_accounts;

-- The underlying table already has RLS policies that restrict access to user's own rows