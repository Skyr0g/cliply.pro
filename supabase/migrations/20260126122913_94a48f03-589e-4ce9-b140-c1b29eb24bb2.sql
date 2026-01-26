-- Remove unused OAuth token columns from social_accounts table
-- These tokens are managed by getlate.dev, not stored locally

-- First, drop the NOT NULL constraint on access_token by dropping and recreating the column
ALTER TABLE public.social_accounts 
  DROP COLUMN IF EXISTS access_token,
  DROP COLUMN IF EXISTS refresh_token;

-- Update the security barrier view to reflect the changes
DROP VIEW IF EXISTS public.social_accounts_safe;

CREATE VIEW public.social_accounts_safe WITH (security_barrier = true) AS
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
FROM public.social_accounts
WHERE user_id = auth.uid();