-- Allow public read of avatar_url and display_name from profiles for landing page showcase
CREATE POLICY "Anyone can view avatar and display name"
ON public.profiles
FOR SELECT
USING (true);

-- Drop the old restrictive select policy since the new one is more permissive
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
