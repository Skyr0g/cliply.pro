-- Create function to prevent usage log modifications
CREATE OR REPLACE FUNCTION public.prevent_usage_log_modification()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Usage logs are immutable audit records and cannot be modified';
END;
$$;

-- Create trigger to prevent updates on usage_logs
CREATE TRIGGER prevent_usage_log_updates
BEFORE UPDATE ON public.usage_logs
FOR EACH ROW
EXECUTE FUNCTION public.prevent_usage_log_modification();

-- Create trigger to prevent deletes on usage_logs
CREATE TRIGGER prevent_usage_log_deletes
BEFORE DELETE ON public.usage_logs
FOR EACH ROW
EXECUTE FUNCTION public.prevent_usage_log_modification();

-- Add explicit RLS policies to deny UPDATE and DELETE operations
CREATE POLICY "Usage logs cannot be updated" 
ON public.usage_logs 
FOR UPDATE 
USING (false);

CREATE POLICY "Usage logs cannot be deleted" 
ON public.usage_logs 
FOR DELETE 
USING (false);