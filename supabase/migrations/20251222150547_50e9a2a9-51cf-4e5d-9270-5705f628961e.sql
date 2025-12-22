-- Create enum for content type
CREATE TYPE public.content_type AS ENUM ('image', 'video');

-- Create enum for generation status
CREATE TYPE public.generation_status AS ENUM ('pending', 'processing', 'completed', 'failed');

-- Create folders table
CREATE TABLE public.folders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on folders
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;

-- Policies for folders
CREATE POLICY "Users can view their own folders" 
ON public.folders FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own folders" 
ON public.folders FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own folders" 
ON public.folders FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own folders" 
ON public.folders FOR DELETE 
USING (auth.uid() = user_id);

-- Create styles table (both predefined and custom)
CREATE TABLE public.styles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID, -- NULL for predefined styles
  name TEXT NOT NULL,
  description TEXT,
  prompt_modifier TEXT NOT NULL, -- Added to user prompt
  category TEXT NOT NULL, -- 'artistic' or 'photographic'
  is_predefined BOOLEAN NOT NULL DEFAULT false,
  thumbnail_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on styles
ALTER TABLE public.styles ENABLE ROW LEVEL SECURITY;

-- Policies for styles - users can see predefined + their own
CREATE POLICY "Users can view predefined styles and their own" 
ON public.styles FOR SELECT 
USING (is_predefined = true OR auth.uid() = user_id);

CREATE POLICY "Users can create their own styles" 
ON public.styles FOR INSERT 
WITH CHECK (auth.uid() = user_id AND is_predefined = false);

CREATE POLICY "Users can update their own styles" 
ON public.styles FOR UPDATE 
USING (auth.uid() = user_id AND is_predefined = false);

CREATE POLICY "Users can delete their own styles" 
ON public.styles FOR DELETE 
USING (auth.uid() = user_id AND is_predefined = false);

-- Create projects table (generated content)
CREATE TABLE public.projects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  folder_id UUID REFERENCES public.folders(id) ON DELETE SET NULL,
  style_id UUID REFERENCES public.styles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  prompt TEXT NOT NULL,
  content_type content_type NOT NULL,
  status generation_status NOT NULL DEFAULT 'pending',
  source_image_url TEXT, -- Optional input image
  result_url TEXT, -- Generated content URL
  thumbnail_url TEXT,
  error_message TEXT,
  metadata JSONB DEFAULT '{}', -- Store settings like dimensions, duration, etc.
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on projects
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Policies for projects
CREATE POLICY "Users can view their own projects" 
ON public.projects FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own projects" 
ON public.projects FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects" 
ON public.projects FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects" 
ON public.projects FOR DELETE 
USING (auth.uid() = user_id);

-- Trigger for updated_at on folders
CREATE TRIGGER update_folders_updated_at
BEFORE UPDATE ON public.folders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for updated_at on styles
CREATE TRIGGER update_styles_updated_at
BEFORE UPDATE ON public.styles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for updated_at on projects
CREATE TRIGGER update_projects_updated_at
BEFORE UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert predefined artistic styles
INSERT INTO public.styles (name, description, prompt_modifier, category, is_predefined) VALUES
('Anime', 'Styl japońskiej animacji z wyrazistymi oczami i żywymi kolorami', 'in anime style, vibrant colors, expressive eyes, manga-inspired, Studio Ghibli aesthetic', 'artistic', true),
('Oil Painting', 'Klasyczny styl olejny z widocznymi pociągnięciami pędzla', 'oil painting style, visible brushstrokes, rich textures, classical art, museum quality', 'artistic', true),
('Watercolor', 'Delikatny styl akwarelowy z przejściami kolorów', 'watercolor painting style, soft color transitions, flowing pigments, artistic, delicate wash', 'artistic', true),
('Sketch', 'Ręcznie rysowany szkic ołówkiem', 'pencil sketch style, hand-drawn, detailed linework, artistic shading, illustration', 'artistic', true),
('Pop Art', 'Odważny styl pop art inspirowany Warholem', 'pop art style, bold colors, halftone dots, Andy Warhol inspired, comic book aesthetic', 'artistic', true),
('Cinematic', 'Filmowy styl z dramatycznym oświetleniem', 'cinematic lighting, movie still, dramatic atmosphere, professional cinematography, 35mm film', 'photographic', true),
('Portrait', 'Profesjonalny portret studyjny', 'professional portrait photography, studio lighting, shallow depth of field, high-end fashion', 'photographic', true),
('Product', 'Czysta fotografia produktowa', 'professional product photography, clean background, studio lighting, commercial quality', 'photographic', true),
('Landscape', 'Epicka fotografia krajobrazowa', 'landscape photography, golden hour lighting, epic vista, National Geographic style', 'photographic', true),
('Street', 'Surowy styl fotografii ulicznej', 'street photography style, candid, urban atmosphere, documentary, authentic moments', 'photographic', true);

-- Create storage bucket for generated content
INSERT INTO storage.buckets (id, name, public) 
VALUES ('generated-content', 'generated-content', true);

-- Create storage bucket for user uploads
INSERT INTO storage.buckets (id, name, public) 
VALUES ('user-uploads', 'user-uploads', true);

-- Storage policies for generated-content bucket
CREATE POLICY "Anyone can view generated content" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'generated-content');

CREATE POLICY "Authenticated users can upload generated content" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'generated-content' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete their own generated content" 
ON storage.objects FOR DELETE 
USING (bucket_id = 'generated-content' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for user-uploads bucket
CREATE POLICY "Anyone can view user uploads" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'user-uploads');

CREATE POLICY "Authenticated users can upload files" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'user-uploads' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete their own uploads" 
ON storage.objects FOR DELETE 
USING (bucket_id = 'user-uploads' AND auth.uid()::text = (storage.foldername(name))[1]);