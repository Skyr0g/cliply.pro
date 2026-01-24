-- Add UPDATE policy for post_statistics (allows service role correction via edge functions)
-- Keep restrictive as stats should typically only be set by webhooks
CREATE POLICY "Post statistics cannot be updated by users"
ON public.post_statistics
FOR UPDATE
USING (false);

-- Add DELETE policy for post_statistics (allows cleanup of old data)
CREATE POLICY "Post statistics cannot be deleted by users"
ON public.post_statistics
FOR DELETE
USING (false);

-- Add UPDATE policy for follower_stats (stats are historical, should not be modified)
CREATE POLICY "Follower stats cannot be updated"
ON public.follower_stats
FOR UPDATE
USING (false);

-- Add DELETE policy for follower_stats (historical data should be preserved)
CREATE POLICY "Follower stats cannot be deleted"
ON public.follower_stats
FOR DELETE
USING (false);