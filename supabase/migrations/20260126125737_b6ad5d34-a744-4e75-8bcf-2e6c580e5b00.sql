-- =============================================================
-- COMPREHENSIVE COST PROTECTION SYSTEM
-- =============================================================

-- 1. Rate Limiting Table - tracks requests per user/IP
CREATE TABLE public.rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  client_ip text,
  operation_type text NOT NULL, -- 'video', 'image', 'tts', 'script'
  window_start timestamp with time zone NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 1,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (user_id, operation_type, window_start)
);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Only service role can manage rate limits
CREATE POLICY "Service role only for rate_limits"
  ON public.rate_limits FOR ALL
  USING (false) WITH CHECK (false);

-- Index for fast lookups
CREATE INDEX idx_rate_limits_user_operation ON public.rate_limits (user_id, operation_type, window_start);

-- 2. Credit Reservations Table - atomic reservation before API call
CREATE TABLE public.credit_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  idempotency_key text NOT NULL UNIQUE,
  operation_type text NOT NULL, -- 'video', 'image', 'tts', 'script'
  provider text, -- 'runway', 'luma', 'kling', 'lovable', 'elevenlabs'
  credits_reserved integer NOT NULL,
  status text NOT NULL DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
  project_id uuid,
  task_id text, -- external provider task ID
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  expires_at timestamp with time zone NOT NULL DEFAULT (now() + interval '30 minutes'),
  settled_at timestamp with time zone,
  final_credits_used integer,
  error_message text
);

ALTER TABLE public.credit_reservations ENABLE ROW LEVEL SECURITY;

-- Users can view their own reservations
CREATE POLICY "Users can view their own reservations"
  ON public.credit_reservations FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role can modify reservations
CREATE POLICY "Reservations cannot be modified by users"
  ON public.credit_reservations FOR INSERT
  WITH CHECK (false);
CREATE POLICY "Reservations cannot be updated by users"
  ON public.credit_reservations FOR UPDATE
  USING (false);
CREATE POLICY "Reservations cannot be deleted"
  ON public.credit_reservations FOR DELETE
  USING (false);

-- Index for idempotency checks and cleanup
CREATE INDEX idx_reservations_idempotency ON public.credit_reservations (idempotency_key);
CREATE INDEX idx_reservations_user_status ON public.credit_reservations (user_id, status);
CREATE INDEX idx_reservations_expires ON public.credit_reservations (expires_at) WHERE status = 'pending';

-- 3. System Settings Table - for kill switch and global config
CREATE TABLE public.system_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_by uuid
);

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- Only admins can view/modify settings (restrictive by default)
CREATE POLICY "System settings are not accessible"
  ON public.system_settings FOR ALL
  USING (false) WITH CHECK (false);

-- Insert default settings
INSERT INTO public.system_settings (key, value) VALUES
  ('generation_enabled', '{"video": true, "image": true, "tts": true, "script": true}'::jsonb),
  ('rate_limits', '{"video": {"per_minute": 5, "per_hour": 30}, "image": {"per_minute": 10, "per_hour": 100}, "tts": {"per_minute": 10, "per_hour": 100}, "script": {"per_minute": 20, "per_hour": 200}}'::jsonb),
  ('max_concurrent_per_user', '{"video": 3, "image": 5, "tts": 5, "script": 10}'::jsonb);

-- 4. Cost Audit Log Table - detailed tracking of all operations
CREATE TABLE public.cost_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  client_ip text,
  operation_type text NOT NULL,
  provider text,
  reservation_id uuid REFERENCES public.credit_reservations(id),
  action text NOT NULL, -- 'reserve', 'complete', 'fail', 'refund', 'rate_limited', 'blocked'
  credits_amount integer,
  balance_before integer,
  balance_after integer,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.cost_audit_log ENABLE ROW LEVEL SECURITY;

-- Users can view their own audit logs
CREATE POLICY "Users can view their own audit logs"
  ON public.cost_audit_log FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role can insert audit logs
CREATE POLICY "Audit logs cannot be inserted by users"
  ON public.cost_audit_log FOR INSERT
  WITH CHECK (false);
CREATE POLICY "Audit logs are immutable"
  ON public.cost_audit_log FOR UPDATE
  USING (false);
CREATE POLICY "Audit logs cannot be deleted"
  ON public.cost_audit_log FOR DELETE
  USING (false);

-- Index for querying
CREATE INDEX idx_audit_log_user ON public.cost_audit_log (user_id, created_at DESC);
CREATE INDEX idx_audit_log_reservation ON public.cost_audit_log (reservation_id);

-- =============================================================
-- SECURITY DEFINER FUNCTIONS
-- =============================================================

-- 5. Check rate limit function
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_user_id uuid,
  p_client_ip text,
  p_operation_type text
)
RETURNS TABLE(allowed boolean, remaining integer, retry_after integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_settings jsonb;
  v_per_minute integer;
  v_per_hour integer;
  v_minute_count integer;
  v_hour_count integer;
  v_minute_start timestamp with time zone;
  v_hour_start timestamp with time zone;
BEGIN
  -- Get rate limit settings
  SELECT value->>p_operation_type INTO v_settings
  FROM public.system_settings WHERE key = 'rate_limits';
  
  IF v_settings IS NULL THEN
    -- No limits configured, allow by default
    RETURN QUERY SELECT true, 999, 0;
    RETURN;
  END IF;
  
  v_per_minute := (v_settings->>'per_minute')::integer;
  v_per_hour := (v_settings->>'per_hour')::integer;
  v_minute_start := date_trunc('minute', now());
  v_hour_start := date_trunc('hour', now());
  
  -- Count requests in current minute
  SELECT COALESCE(SUM(request_count), 0) INTO v_minute_count
  FROM public.rate_limits
  WHERE user_id = p_user_id
    AND operation_type = p_operation_type
    AND window_start >= v_minute_start;
  
  -- Count requests in current hour
  SELECT COALESCE(SUM(request_count), 0) INTO v_hour_count
  FROM public.rate_limits
  WHERE user_id = p_user_id
    AND operation_type = p_operation_type
    AND window_start >= v_hour_start;
  
  -- Check minute limit
  IF v_minute_count >= v_per_minute THEN
    RETURN QUERY SELECT false, 0, EXTRACT(EPOCH FROM (v_minute_start + interval '1 minute' - now()))::integer;
    RETURN;
  END IF;
  
  -- Check hour limit
  IF v_hour_count >= v_per_hour THEN
    RETURN QUERY SELECT false, 0, EXTRACT(EPOCH FROM (v_hour_start + interval '1 hour' - now()))::integer;
    RETURN;
  END IF;
  
  -- Increment rate limit counter
  INSERT INTO public.rate_limits (user_id, client_ip, operation_type, window_start, request_count)
  VALUES (p_user_id, p_client_ip, p_operation_type, v_minute_start, 1)
  ON CONFLICT (user_id, operation_type, window_start) 
  DO UPDATE SET request_count = rate_limits.request_count + 1;
  
  RETURN QUERY SELECT true, LEAST(v_per_minute - v_minute_count - 1, v_per_hour - v_hour_count - 1), 0;
END;
$$;

-- 6. Check concurrency limit function
CREATE OR REPLACE FUNCTION public.check_concurrency_limit(
  p_user_id uuid,
  p_operation_type text
)
RETURNS TABLE(allowed boolean, current_count integer, max_allowed integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_max_concurrent integer;
  v_current_count integer;
BEGIN
  -- Get max concurrent from settings
  SELECT (value->>p_operation_type)::integer INTO v_max_concurrent
  FROM public.system_settings WHERE key = 'max_concurrent_per_user';
  
  IF v_max_concurrent IS NULL THEN
    v_max_concurrent := 5; -- Default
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
$$;

-- 7. Check kill switch function
CREATE OR REPLACE FUNCTION public.is_generation_enabled(p_operation_type text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_enabled boolean;
BEGIN
  SELECT (value->>p_operation_type)::boolean INTO v_enabled
  FROM public.system_settings WHERE key = 'generation_enabled';
  
  RETURN COALESCE(v_enabled, true);
END;
$$;

-- 8. Reserve credits function (atomic)
CREATE OR REPLACE FUNCTION public.reserve_credits(
  p_idempotency_key text,
  p_operation_type text,
  p_provider text,
  p_credits integer,
  p_project_id uuid DEFAULT NULL,
  p_client_ip text DEFAULT NULL
)
RETURNS TABLE(success boolean, reservation_id uuid, message text, balance_after integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_current_balance integer;
  v_new_balance integer;
  v_reservation_id uuid;
  v_existing_reservation public.credit_reservations%ROWTYPE;
  v_rate_allowed boolean;
  v_concurrent_allowed boolean;
  v_enabled boolean;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN QUERY SELECT false, NULL::uuid, 'Not authenticated'::text, 0;
    RETURN;
  END IF;
  
  -- Check kill switch
  SELECT public.is_generation_enabled(p_operation_type) INTO v_enabled;
  IF NOT v_enabled THEN
    -- Log blocked attempt
    INSERT INTO public.cost_audit_log (user_id, client_ip, operation_type, provider, action, metadata)
    VALUES (v_user_id, p_client_ip, p_operation_type, p_provider, 'blocked', 
            jsonb_build_object('reason', 'kill_switch'));
    
    RETURN QUERY SELECT false, NULL::uuid, 'Service temporarily disabled'::text, 0;
    RETURN;
  END IF;
  
  -- Check idempotency - return existing if found
  SELECT * INTO v_existing_reservation
  FROM public.credit_reservations
  WHERE idempotency_key = p_idempotency_key;
  
  IF FOUND THEN
    -- Return existing reservation (idempotent)
    RETURN QUERY SELECT true, v_existing_reservation.id, 'Existing reservation'::text, 
                        (SELECT balance FROM public.user_credits WHERE user_id = v_user_id);
    RETURN;
  END IF;
  
  -- Check rate limit
  SELECT allowed INTO v_rate_allowed
  FROM public.check_rate_limit(v_user_id, p_client_ip, p_operation_type);
  
  IF NOT v_rate_allowed THEN
    -- Log rate limited attempt
    INSERT INTO public.cost_audit_log (user_id, client_ip, operation_type, provider, action, metadata)
    VALUES (v_user_id, p_client_ip, p_operation_type, p_provider, 'rate_limited', '{}');
    
    RETURN QUERY SELECT false, NULL::uuid, 'Rate limit exceeded. Please wait before trying again.'::text, 0;
    RETURN;
  END IF;
  
  -- Check concurrency limit
  SELECT allowed INTO v_concurrent_allowed
  FROM public.check_concurrency_limit(v_user_id, p_operation_type);
  
  IF NOT v_concurrent_allowed THEN
    INSERT INTO public.cost_audit_log (user_id, client_ip, operation_type, provider, action, metadata)
    VALUES (v_user_id, p_client_ip, p_operation_type, p_provider, 'rate_limited', 
            jsonb_build_object('reason', 'concurrency'));
    
    RETURN QUERY SELECT false, NULL::uuid, 'Too many concurrent operations. Please wait for existing ones to complete.'::text, 0;
    RETURN;
  END IF;
  
  -- Lock and check balance
  SELECT balance INTO v_current_balance
  FROM public.user_credits
  WHERE user_id = v_user_id
  FOR UPDATE;
  
  IF v_current_balance IS NULL THEN
    RETURN QUERY SELECT false, NULL::uuid, 'Credit record not found'::text, 0;
    RETURN;
  END IF;
  
  IF v_current_balance < p_credits THEN
    INSERT INTO public.cost_audit_log (user_id, client_ip, operation_type, provider, action, 
                                        credits_amount, balance_before, metadata)
    VALUES (v_user_id, p_client_ip, p_operation_type, p_provider, 'insufficient',
            p_credits, v_current_balance, '{}');
    
    RETURN QUERY SELECT false, NULL::uuid, 
                        format('Insufficient credits. Need %s, have %s', p_credits, v_current_balance)::text, 
                        v_current_balance;
    RETURN;
  END IF;
  
  -- Deduct credits atomically
  v_new_balance := v_current_balance - p_credits;
  
  UPDATE public.user_credits
  SET balance = v_new_balance, updated_at = now()
  WHERE user_id = v_user_id;
  
  -- Create reservation
  INSERT INTO public.credit_reservations (
    user_id, idempotency_key, operation_type, provider, credits_reserved, project_id, status
  )
  VALUES (
    v_user_id, p_idempotency_key, p_operation_type, p_provider, p_credits, p_project_id, 'pending'
  )
  RETURNING id INTO v_reservation_id;
  
  -- Log the reservation
  INSERT INTO public.cost_audit_log (
    user_id, client_ip, operation_type, provider, reservation_id, action,
    credits_amount, balance_before, balance_after
  )
  VALUES (
    v_user_id, p_client_ip, p_operation_type, p_provider, v_reservation_id, 'reserve',
    p_credits, v_current_balance, v_new_balance
  );
  
  RETURN QUERY SELECT true, v_reservation_id, 'Credits reserved'::text, v_new_balance;
END;
$$;

-- 9. Complete reservation function
CREATE OR REPLACE FUNCTION public.complete_reservation(
  p_reservation_id uuid,
  p_task_id text DEFAULT NULL,
  p_final_credits integer DEFAULT NULL
)
RETURNS TABLE(success boolean, message text, credits_refunded integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reservation public.credit_reservations%ROWTYPE;
  v_user_id uuid;
  v_refund integer := 0;
  v_current_balance integer;
  v_new_balance integer;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN QUERY SELECT false, 'Not authenticated'::text, 0;
    RETURN;
  END IF;
  
  -- Get and lock reservation
  SELECT * INTO v_reservation
  FROM public.credit_reservations
  WHERE id = p_reservation_id AND user_id = v_user_id
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'Reservation not found'::text, 0;
    RETURN;
  END IF;
  
  IF v_reservation.status != 'pending' THEN
    RETURN QUERY SELECT false, 'Reservation already settled'::text, 0;
    RETURN;
  END IF;
  
  -- Calculate refund if final cost is less than reserved
  IF p_final_credits IS NOT NULL AND p_final_credits < v_reservation.credits_reserved THEN
    v_refund := v_reservation.credits_reserved - p_final_credits;
    
    -- Refund the difference
    SELECT balance INTO v_current_balance
    FROM public.user_credits WHERE user_id = v_user_id FOR UPDATE;
    
    v_new_balance := v_current_balance + v_refund;
    
    UPDATE public.user_credits
    SET balance = v_new_balance, updated_at = now()
    WHERE user_id = v_user_id;
  END IF;
  
  -- Update reservation
  UPDATE public.credit_reservations
  SET status = 'completed',
      settled_at = now(),
      task_id = COALESCE(p_task_id, task_id),
      final_credits_used = COALESCE(p_final_credits, credits_reserved)
  WHERE id = p_reservation_id;
  
  -- Insert usage log for tracking
  INSERT INTO public.usage_logs (user_id, provider, credits_used, content_type, project_id)
  VALUES (v_user_id, v_reservation.provider, 
          COALESCE(p_final_credits, v_reservation.credits_reserved),
          v_reservation.operation_type, v_reservation.project_id);
  
  -- Log completion
  INSERT INTO public.cost_audit_log (
    user_id, operation_type, provider, reservation_id, action,
    credits_amount, metadata
  )
  VALUES (
    v_user_id, v_reservation.operation_type, v_reservation.provider, p_reservation_id, 'complete',
    COALESCE(p_final_credits, v_reservation.credits_reserved),
    jsonb_build_object('task_id', p_task_id, 'refund', v_refund)
  );
  
  RETURN QUERY SELECT true, 'Reservation completed'::text, v_refund;
END;
$$;

-- 10. Fail/refund reservation function
CREATE OR REPLACE FUNCTION public.fail_reservation(
  p_reservation_id uuid,
  p_error_message text DEFAULT NULL
)
RETURNS TABLE(success boolean, message text, credits_refunded integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reservation public.credit_reservations%ROWTYPE;
  v_user_id uuid;
  v_current_balance integer;
  v_new_balance integer;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN QUERY SELECT false, 'Not authenticated'::text, 0;
    RETURN;
  END IF;
  
  -- Get and lock reservation
  SELECT * INTO v_reservation
  FROM public.credit_reservations
  WHERE id = p_reservation_id AND user_id = v_user_id
  FOR UPDATE;
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'Reservation not found'::text, 0;
    RETURN;
  END IF;
  
  IF v_reservation.status != 'pending' THEN
    RETURN QUERY SELECT false, 'Reservation already settled'::text, 0;
    RETURN;
  END IF;
  
  -- Refund credits
  SELECT balance INTO v_current_balance
  FROM public.user_credits WHERE user_id = v_user_id FOR UPDATE;
  
  v_new_balance := v_current_balance + v_reservation.credits_reserved;
  
  UPDATE public.user_credits
  SET balance = v_new_balance, updated_at = now()
  WHERE user_id = v_user_id;
  
  -- Update reservation
  UPDATE public.credit_reservations
  SET status = 'failed',
      settled_at = now(),
      error_message = p_error_message,
      final_credits_used = 0
  WHERE id = p_reservation_id;
  
  -- Log refund
  INSERT INTO public.cost_audit_log (
    user_id, operation_type, provider, reservation_id, action,
    credits_amount, balance_before, balance_after, metadata
  )
  VALUES (
    v_user_id, v_reservation.operation_type, v_reservation.provider, p_reservation_id, 'refund',
    v_reservation.credits_reserved, v_current_balance, v_new_balance,
    jsonb_build_object('error', p_error_message)
  );
  
  RETURN QUERY SELECT true, 'Credits refunded'::text, v_reservation.credits_reserved;
END;
$$;

-- 11. Cleanup expired reservations (to be called by cron)
CREATE OR REPLACE FUNCTION public.cleanup_expired_reservations()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer := 0;
  v_reservation RECORD;
  v_current_balance integer;
BEGIN
  -- Find and refund expired pending reservations
  FOR v_reservation IN
    SELECT * FROM public.credit_reservations
    WHERE status = 'pending' AND expires_at < now()
    FOR UPDATE
  LOOP
    -- Refund credits
    SELECT balance INTO v_current_balance
    FROM public.user_credits WHERE user_id = v_reservation.user_id FOR UPDATE;
    
    UPDATE public.user_credits
    SET balance = balance + v_reservation.credits_reserved, updated_at = now()
    WHERE user_id = v_reservation.user_id;
    
    -- Mark as failed
    UPDATE public.credit_reservations
    SET status = 'failed',
        settled_at = now(),
        error_message = 'Reservation expired'
    WHERE id = v_reservation.id;
    
    -- Log
    INSERT INTO public.cost_audit_log (
      user_id, operation_type, provider, reservation_id, action, credits_amount, metadata
    )
    VALUES (
      v_reservation.user_id, v_reservation.operation_type, v_reservation.provider,
      v_reservation.id, 'refund', v_reservation.credits_reserved,
      jsonb_build_object('reason', 'expired')
    );
    
    v_count := v_count + 1;
  END LOOP;
  
  -- Cleanup old rate limit records (older than 2 hours)
  DELETE FROM public.rate_limits WHERE window_start < now() - interval '2 hours';
  
  RETURN v_count;
END;
$$;

-- 12. Grant execute permissions
GRANT EXECUTE ON FUNCTION public.check_rate_limit TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_concurrency_limit TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_generation_enabled TO authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_credits TO authenticated;
GRANT EXECUTE ON FUNCTION public.complete_reservation TO authenticated;
GRANT EXECUTE ON FUNCTION public.fail_reservation TO authenticated;