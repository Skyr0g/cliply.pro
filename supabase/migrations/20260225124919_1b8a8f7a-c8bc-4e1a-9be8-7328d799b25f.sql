
CREATE OR REPLACE FUNCTION public.check_concurrency_limit(p_user_id uuid, p_operation_type text)
 RETURNS TABLE(allowed boolean, current_count integer, max_allowed integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_max_concurrent integer;
  v_current_count integer;
  v_has_subscription boolean;
BEGIN
  -- Check if user has an active subscription (Basic, Pro, or Unlimited)
  SELECT EXISTS (
    SELECT 1 FROM public.credit_transactions
    WHERE user_id = p_user_id
      AND transaction_type = 'subscription'
      AND subscription_end > now()
  ) INTO v_has_subscription;

  -- Get base max concurrent from settings
  SELECT (value->>p_operation_type)::integer INTO v_max_concurrent
  FROM public.system_settings WHERE key = 'max_concurrent_per_user';
  
  IF v_max_concurrent IS NULL THEN
    v_max_concurrent := 5; -- Default for free users
  END IF;

  -- Premium users get double the limit (default 10)
  IF v_has_subscription THEN
    v_max_concurrent := v_max_concurrent * 2;
  END IF;
  
  -- Count pending reservations for this user
  SELECT COUNT(*) INTO v_current_count
  FROM public.credit_reservations
  WHERE user_id = p_user_id
    AND operation_type = p_operation_type
    AND status = 'pending'
    AND expires_at > now();
  
  IF v_current_count >= v_max_concurrent THEN
    RETURN QUERY SELECT false, v_current_count, v_max_concurrent;
    RETURN;
  END IF;
  
  RETURN QUERY SELECT true, v_current_count, v_max_concurrent;
END;
$function$;
