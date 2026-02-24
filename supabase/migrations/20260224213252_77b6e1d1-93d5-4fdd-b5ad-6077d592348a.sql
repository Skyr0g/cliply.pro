
CREATE OR REPLACE FUNCTION public.handle_new_user_credits()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.user_credits (user_id, balance)
  VALUES (new.id, 30);
  RETURN new;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_credit_balance()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  
  IF v_balance IS NULL THEN
    INSERT INTO public.user_credits (user_id, balance)
    VALUES (v_user_id, 30)
    ON CONFLICT (user_id) DO NOTHING
    RETURNING balance INTO v_balance;
    
    IF v_balance IS NULL THEN
      SELECT balance INTO v_balance
      FROM public.user_credits
      WHERE user_id = v_user_id;
    END IF;
  END IF;
  
  RETURN COALESCE(v_balance, 0);
END;
$function$;
