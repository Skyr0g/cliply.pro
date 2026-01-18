-- Make user-uploads bucket private (users' source images should be protected)
-- Keep generated-content public (users intend to share these on social media)

UPDATE storage.buckets 
SET public = false 
WHERE id = 'user-uploads';

-- Drop the overly permissive policy for user-uploads
DROP POLICY IF EXISTS "Anyone can view user uploads" ON storage.objects;

-- Create owner-only view policy for user-uploads
CREATE POLICY "Users can view their own uploads" 
ON storage.objects FOR SELECT 
USING (
  bucket_id = 'user-uploads' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);