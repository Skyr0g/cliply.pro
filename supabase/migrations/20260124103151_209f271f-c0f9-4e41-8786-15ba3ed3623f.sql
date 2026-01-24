-- Create a view that hides sensitive token columns from client access
-- The actual social_accounts table will only be accessible via service role

-- Drop existing policies that allow direct access to tokens
DROP POLICY IF EXISTS "Users can view their own social accounts" ON public.social_accounts;
DROP POLICY IF EXISTS "Users can create their own social accounts" ON public.social_accounts;
DROP POLICY IF EXISTS "Users can update their own social accounts" ON public.social_accounts;
DROP POLICY IF EXISTS "Users can delete their own social accounts" ON public.social_accounts;

-- Create restrictive policies - only allow SELECT on non-sensitive columns via a view
-- Direct table access is now blocked for regular users

-- Create a view that exposes only safe columns (no tokens)
CREATE OR REPLACE VIEW public.social_accounts_safe AS
SELECT 
  id,
  user_id,
  platform,
  token_expires_at,
  created_at,
  updated_at,
  profile_id,
  profile_picture_url,
  platform_user_id,
  platform_username
FROM public.social_accounts;

-- Grant SELECT on the view to authenticated users
GRANT SELECT ON public.social_accounts_safe TO authenticated;

-- Create RLS-like security by creating a security barrier view
DROP VIEW IF EXISTS public.social_accounts_safe;

CREATE VIEW public.social_accounts_safe 
WITH (security_barrier = true, security_invoker = true) AS
SELECT 
  id,
  user_id,
  platform,
  token_expires_at,
  created_at,
  updated_at,
  profile_id,
  profile_picture_url,
  platform_user_id,
  platform_username
FROM public.social_accounts
WHERE auth.uid() = user_id;

GRANT SELECT ON public.social_accounts_safe TO authenticated;

-- Now create restrictive policies on the actual table
-- Users cannot SELECT tokens directly - they must use the safe view
CREATE POLICY "Block direct token access from clients"
ON public.social_accounts
FOR SELECT
USING (false);

-- Service role (edge functions) can still access everything
-- This is implicit as service role bypasses RLS

-- Users can still insert via edge functions (service role)
-- No INSERT policy needed since edge functions handle account creation

-- Users can delete their own accounts
CREATE POLICY "Users can delete their own social accounts"
ON public.social_accounts
FOR DELETE
USING (auth.uid() = user_id);

-- No UPDATE from client - only edge functions (service role) should update tokens
CREATE POLICY "Block direct updates from clients"
ON public.social_accounts
FOR UPDATE
USING (false);