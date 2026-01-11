-- Add constraint to prevent negative balances
ALTER TABLE public.user_credits
ADD CONSTRAINT balance_non_negative CHECK (balance >= 0);

-- Create atomic credit deduction function with audit logging
CREATE OR REPLACE FUNCTION public.deduct_credits(
  p_provider text,
  p_cost integer,
  p_project_id uuid DEFAULT NULL,
  p_content_type text DEFAULT 'video'
)
RETURNS TABLE(success boolean, new_balance integer, message text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_current_balance integer;
  v_new_balance integer;
BEGIN
  -- Get the authenticated user's ID
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN QUERY SELECT false, 0, 'Not authenticated'::text;
    RETURN;
  END IF;
  
  -- Lock the user's credit row and get current balance atomically
  SELECT balance INTO v_current_balance
  FROM public.user_credits
  WHERE user_id = v_user_id
  FOR UPDATE;
  
  IF v_current_balance IS NULL THEN
    RETURN QUERY SELECT false, 0, 'Credit record not found'::text;
    RETURN;
  END IF;
  
  IF v_current_balance < p_cost THEN
    RETURN QUERY SELECT false, v_current_balance, 
      format('Insufficient credits. Need %s, have %s', p_cost, v_current_balance)::text;
    RETURN;
  END IF;
  
  -- Calculate and update new balance atomically
  v_new_balance := v_current_balance - p_cost;
  
  UPDATE public.user_credits
  SET balance = v_new_balance, updated_at = now()
  WHERE user_id = v_user_id;
  
  -- Insert usage log atomically within same transaction
  INSERT INTO public.usage_logs (user_id, provider, credits_used, content_type, project_id)
  VALUES (v_user_id, p_provider, p_cost, p_content_type, p_project_id);
  
  RETURN QUERY SELECT true, v_new_balance, 'Credits deducted successfully'::text;
END;
$$;

-- Create function to safely get user's credit balance
CREATE OR REPLACE FUNCTION public.get_credit_balance()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_balance integer;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN NULL;
  END IF;
  
  SELECT balance INTO v_balance
  FROM public.user_credits
  WHERE user_id = v_user_id;
  
  -- If no record exists, create one with default balance
  IF v_balance IS NULL THEN
    INSERT INTO public.user_credits (user_id, balance)
    VALUES (v_user_id, 100)
    ON CONFLICT (user_id) DO NOTHING
    RETURNING balance INTO v_balance;
    
    -- If insert failed due to race condition, select again
    IF v_balance IS NULL THEN
      SELECT balance INTO v_balance
      FROM public.user_credits
      WHERE user_id = v_user_id;
    END IF;
  END IF;
  
  RETURN COALESCE(v_balance, 0);
END;
$$;

-- Remove the UPDATE policy that allows client-side credit modifications
DROP POLICY IF EXISTS "Users can update their own credits" ON public.user_credits;

-- Grant execute permissions on the new functions
GRANT EXECUTE ON FUNCTION public.deduct_credits(text, integer, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_credit_balance() TO authenticated;