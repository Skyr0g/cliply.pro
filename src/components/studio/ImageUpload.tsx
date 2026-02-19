import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, X, Image as ImageIcon, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ImageUploadProps {
  onUpload: (url: string) => void;
  currentImage?: string | null;
  onRemove?: () => void;
  accept?: string;
  label?: string;
  sublabel?: string;
  maxSizeMB?: number;
  successMessage?: string;
}

export const ImageUpload = ({ 
  onUpload, 
  currentImage, 
  onRemove, 
  accept = 'image/*',
  label = 'Drag file or click',
  sublabel = 'PNG, JPG up to 10MB',
  maxSizeMB = 10,
  successMessage = 'Image uploaded',
}: ImageUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isMediaFile = (file: File) => {
    return file.type.startsWith('image/') || file.type.startsWith('audio/') || file.type.startsWith('video/');
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!isMediaFile(file)) {
      toast.error('Please select a supported file');
      return;
    }

    // Validate file size
    if (file.size > maxSizeMB * 1024 * 1024) {
      toast.error(`File is too large (max ${maxSizeMB}MB)`);
      return;
    }

    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('user-uploads')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Use signed URL since user-uploads bucket is private
      const { data: signedUrlData, error: signedUrlError } = await supabase.storage
        .from('user-uploads')
        .createSignedUrl(fileName, 3600); // 1 hour validity

      if (signedUrlError || !signedUrlData?.signedUrl) {
        throw new Error('Failed to generate signed URL');
      }

      onUpload(signedUrlData.signedUrl);
      toast.success(successMessage || 'Image uploaded');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="relative">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleUpload}
        accept={accept}
        className="hidden"
      />
      
      {currentImage ? (
        <div className="relative group">
          {currentImage.match(/\.(mp4|mov|webm|avi|mkv|mp3|wav|m4a|ogg|flac)(\?|$)/i) ? (
            <div className="w-full h-40 rounded-xl border border-green-500/30 bg-green-500/5 flex flex-col items-center justify-center gap-2">
              <CheckCircle className="w-8 h-8 text-green-500" />
              <p className="text-sm font-medium text-green-400">File uploaded</p>
            </div>
          ) : (
            <img
              src={currentImage}
              alt="Uploaded"
              className="w-full h-40 object-cover rounded-xl border border-border"
            />
          )}
          {onRemove && (
            <button
              onClick={onRemove}
              className="absolute top-2 right-2 p-1.5 bg-background/80 hover:bg-destructive rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full h-40 border-dashed border-2 flex flex-col items-center justify-center gap-3 hover:border-primary/50 hover:bg-primary/5 transition-colors"
        >
          {uploading ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                <Upload className="w-6 h-6 text-muted-foreground" />
              </div>
               <div className="text-center">
                <p className="font-medium">{label}</p>
                <p className="text-sm text-muted-foreground">{sublabel}</p>
               </div>
            </>
          )}
        </Button>
      )}
    </div>
  );
};