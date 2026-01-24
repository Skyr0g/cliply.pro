-- Add restrictive INSERT policy that blocks all client-side inserts (only service role can insert)
CREATE POLICY "Only service role can insert credits" 
ON public.user_credits 
FOR INSERT 
WITH CHECK (false);

-- Add restrictive UPDATE policy that blocks all client-side updates (only service role can update)
CREATE POLICY "Only service role can update credits" 
ON public.user_credits 
FOR UPDATE 
USING (false);

-- Add restrictive DELETE policy that blocks all client-side deletes
CREATE POLICY "Credits cannot be deleted" 
ON public.user_credits 
FOR DELETE 
USING (false);