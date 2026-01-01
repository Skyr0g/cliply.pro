-- Create custom video examples table
CREATE TABLE public.custom_video_examples (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  prompt TEXT,
  script TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.custom_video_examples ENABLE ROW LEVEL SECURITY;

-- Users can only view their own custom examples
CREATE POLICY "Users can view their own custom examples"
ON public.custom_video_examples
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own custom examples
CREATE POLICY "Users can create their own custom examples"
ON public.custom_video_examples
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own custom examples
CREATE POLICY "Users can update their own custom examples"
ON public.custom_video_examples
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own custom examples
CREATE POLICY "Users can delete their own custom examples"
ON public.custom_video_examples
FOR DELETE
USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_custom_video_examples_updated_at
BEFORE UPDATE ON public.custom_video_examples
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();