import { useState, useRef } from 'react';
import { PREDEFINED_AVATARS, isPredefinedAvatar } from '@/data/avatarLibrary';
import { UserAvatar } from '@/components/ui/user-avatar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Upload, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface AvatarPickerProps {
  currentAvatar: string | null;
  displayName: string | null;
  onAvatarChange: (newAvatarUrl: string) => void;
}

export const AvatarPicker = ({ currentAvatar, displayName, onAvatarChange }: AvatarPickerProps) => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB');
      return;
    }

    setUploading(true);
    try {
      // Resize image on canvas
      const resized = await resizeImage(file, 256, 256);

      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${user.id}/avatar.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('user-uploads')
        .upload(path, resized, { upsert: true, contentType: file.type });

      if (uploadError) throw uploadError;

      // Get signed URL for display
      const { data: signedData } = await supabase.storage
        .from('user-uploads')
        .createSignedUrl(path, 60 * 60 * 24 * 365); // 1 year

      if (signedData?.signedUrl) {
        onAvatarChange(signedData.signedUrl);
        toast.success('Avatar uploaded!');
      }
    } catch (err: any) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const selectPredefined = (avatarId: string) => {
    onAvatarChange(avatarId);
  };

  return (
    <div className="space-y-4">
      <Label>Avatar</Label>

      {/* Current avatar preview */}
      <div className="flex items-center gap-4">
        <UserAvatar avatarUrl={currentAvatar} displayName={displayName} size="lg" />
        <div>
          <p className="text-sm font-medium">Current Avatar</p>
          <p className="text-xs text-muted-foreground">Choose from gallery or upload your own</p>
        </div>
      </div>

      {/* Upload button */}
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="gap-2"
        >
          <Upload className="h-4 w-4" />
          {uploading ? 'Uploading...' : 'Upload Photo'}
        </Button>
      </div>

      {/* Predefined avatars grid */}
      <div>
        <p className="text-xs text-muted-foreground mb-2">Or choose from gallery:</p>
        <div className="grid grid-cols-5 gap-2">
          {PREDEFINED_AVATARS.map((avatar) => (
            <button
              key={avatar.id}
              onClick={() => selectPredefined(avatar.id)}
              className={`relative flex items-center justify-center h-12 w-12 rounded-full bg-gradient-to-br ${avatar.gradient} text-xl transition-all hover:scale-110 hover:ring-2 hover:ring-primary ${
                currentAvatar === avatar.id ? 'ring-2 ring-primary scale-110' : ''
              }`}
              title={avatar.label}
            >
              {avatar.emoji}
              {currentAvatar === avatar.id && (
                <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary flex items-center justify-center">
                  <Check className="h-3 w-3 text-primary-foreground" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Reset to initial */}
      <Button
        variant="ghost"
        size="sm"
        className="text-xs text-muted-foreground"
        onClick={() => onAvatarChange('')}
      >
        Use my initial as avatar
      </Button>
    </div>
  );
};

// Resize image to max dimensions
async function resizeImage(file: File, maxW: number, maxH: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      let w = img.width, h = img.height;

      // Crop to square (center)
      const size = Math.min(w, h);
      const sx = (w - size) / 2;
      const sy = (h - size) / 2;

      canvas.width = maxW;
      canvas.height = maxH;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, sx, sy, size, size, 0, 0, maxW, maxH);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Resize failed'))),
        'image/jpeg',
        0.85
      );
    };
    img.onerror = reject;
    img.src = url;
  });
}
