
-- Drop the overly permissive public read policy
DROP POLICY IF EXISTS "Anyone can view avatar and display name" ON public.profiles;

-- Replace with policy that only allows users to view their own profile
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = user_id);
