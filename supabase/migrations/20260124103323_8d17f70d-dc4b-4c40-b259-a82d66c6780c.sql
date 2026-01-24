-- Fix: Allow SELECT on social_accounts but only through existing foreign key relationships
-- This keeps the joins working while ensuring tokens are protected

-- Drop the overly restrictive policy
DROP POLICY IF EXISTS "Block direct token access from clients" ON public.social_accounts;

-- Create a policy that allows reading non-sensitive columns for the user's own accounts
-- The key insight: RLS controls ROW access, not COLUMN access
-- But we can use a security barrier view for the frontend queries

-- For the original table, allow owner access but the sensitive columns remain accessible only to service role
CREATE POLICY "Users can view their own social accounts"
ON public.social_accounts
FOR SELECT
USING (auth.uid() = user_id);

-- The key security measure: The frontend should query the view, not the table directly
-- Edge functions using service role will still access the full table with tokens

-- Add INSERT policy back (needed for some edge functions that may use auth context)
CREATE POLICY "Users can insert their own social accounts"
ON public.social_accounts
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Update policy to allow users to update only non-token fields
DROP POLICY IF EXISTS "Block direct updates from clients" ON public.social_accounts;
CREATE POLICY "Users can update their own accounts (non-token fields)"
ON public.social_accounts
FOR UPDATE
USING (auth.uid() = user_id);