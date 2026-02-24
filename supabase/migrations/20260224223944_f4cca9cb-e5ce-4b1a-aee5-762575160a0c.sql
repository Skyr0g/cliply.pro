
-- Create credit_transactions table to log all credit changes (purchases, subscriptions, top-ups)
CREATE TABLE public.credit_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  amount INTEGER NOT NULL, -- positive = credits added
  transaction_type TEXT NOT NULL, -- 'one_time_purchase', 'subscription_renewal', 'subscription_initial'
  description TEXT, -- e.g. "50 Credits Pack", "Pro Plan - Monthly"
  stripe_session_id TEXT,
  stripe_subscription_id TEXT,
  subscription_tier TEXT, -- 'basic', 'pro', 'unlimited'
  subscription_end TIMESTAMP WITH TIME ZONE, -- when subscription period ends
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

-- Users can view their own transactions
CREATE POLICY "Users can view their own credit transactions"
  ON public.credit_transactions FOR SELECT
  USING (auth.uid() = user_id);

-- Users cannot insert/update/delete (service role only via webhook)
CREATE POLICY "Credit transactions cannot be inserted by users"
  ON public.credit_transactions FOR INSERT
  WITH CHECK (false);

CREATE POLICY "Credit transactions cannot be updated"
  ON public.credit_transactions FOR UPDATE
  USING (false);

CREATE POLICY "Credit transactions cannot be deleted"
  ON public.credit_transactions FOR DELETE
  USING (false);

-- Index for fast lookups
CREATE INDEX idx_credit_transactions_user_id ON public.credit_transactions(user_id);
CREATE INDEX idx_credit_transactions_created_at ON public.credit_transactions(created_at DESC);
