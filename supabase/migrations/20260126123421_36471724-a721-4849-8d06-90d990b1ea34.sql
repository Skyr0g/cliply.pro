-- Fix SECURITY DEFINER view by explicitly setting security_invoker = true
DROP VIEW IF EXISTS public.social_accounts_safe;

-- Create view with SECURITY INVOKER (uses querying user's permissions, not owner's)
CREATE VIEW public.social_accounts_safe 
WITH (security_invoker = true) AS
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