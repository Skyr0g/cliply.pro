import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle, Film, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface VideoFrameExtractorProps {
  videoUrl: string;
  onFrameSelected: (frameUrl: string) => void;
  disabled?: boolean;
}

interface ExtractedFrame {
  timestamp: number;
  dataUrl: string;
  label: string;
}

export const VideoFrameExtractor = ({ videoUrl, onFrameSelected, disabled }: VideoFrameExtractorProps) => {
  const [frames, setFrames] = useState<ExtractedFrame[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (videoUrl) {
      extractFrames();
    }
  }, [videoUrl]);

  const extractFrames = async () => {
    setExtracting(true);
    setFrames([]);
    setSelectedIndex(null);

    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.preload = 'auto';
    video.muted = true;

    try {
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error('Failed to load video'));
        video.src = videoUrl;
      });

      const duration = video.duration;
      if (!duration || duration <= 0) {
        toast.error('Could not read video duration');
        setExtracting(false);
        return;
      }

      // Extract 6 frames at evenly spaced intervals
      const frameCount = 6;
      const timestamps: number[] = [];
      for (let i = 0; i < frameCount; i++) {
        timestamps.push((duration * i) / (frameCount - 1));
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const extractedFrames: ExtractedFrame[] = [];

      for (const timestamp of timestamps) {
        await new Promise<void>((resolve) => {
          video.currentTime = timestamp;
          video.onseeked = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

            const seconds = Math.floor(timestamp);
            const label = `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;

            extractedFrames.push({ timestamp, dataUrl, label });
            resolve();
          };
        });
      }

      setFrames(extractedFrames);
    } catch (err) {
      console.error('Frame extraction error:', err);
      toast.error('Failed to extract frames from video');
    } finally {
      setExtracting(false);
      video.remove();
    }
  };

  const handleFrameSelect = async (index: number) => {
    if (uploading || disabled) return;
    setSelectedIndex(index);
    setUploading(true);

    try {
      const frame = frames[index];
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Convert dataUrl to blob
      const res = await fetch(frame.dataUrl);
      const blob = await res.blob();

      const fileName = `${user.id}/${Date.now()}-frame.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('user-uploads')
        .upload(fileName, blob, { contentType: 'image/jpeg' });

      if (uploadError) throw uploadError;

      const { data: signedUrlData, error: signedUrlError } = await supabase.storage
        .from('user-uploads')
        .createSignedUrl(fileName, 3600);

      if (signedUrlError || !signedUrlData?.signedUrl) {
        throw new Error('Failed to generate signed URL');
      }

      onFrameSelected(signedUrlData.signedUrl);
      toast.success('Frame selected as source image');
    } catch (err) {
      console.error('Frame upload error:', err);
      toast.error('Failed to upload selected frame');
      setSelectedIndex(null);
    } finally {
      setUploading(false);
    }
  };

  if (extracting) {
    return (
      <div className="w-full py-6 flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-muted/30">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Extracting frames from video...</p>
      </div>
    );
  }

  if (frames.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Film className="w-4 h-4 text-primary" />
        <label className="text-sm font-medium">Choose a frame as source</label>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {frames.map((frame, i) => (
          <button
            key={i}
            onClick={() => handleFrameSelect(i)}
            disabled={uploading || disabled}
            className={cn(
              'relative rounded-lg overflow-hidden border-2 transition-all hover:scale-[1.02] group',
              selectedIndex === i
                ? 'border-green-500 ring-2 ring-green-500/30'
                : 'border-border hover:border-primary/50'
            )}
          >
            <img
              src={frame.dataUrl}
              alt={`Frame at ${frame.label}`}
              className="w-full aspect-video object-cover"
            />
            <span className="absolute bottom-1 left-1 text-[10px] bg-black/70 text-white px-1.5 py-0.5 rounded">
              {frame.label}
            </span>
            {selectedIndex === i && (
              <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-white" />
                ) : (
                  <CheckCircle className="w-6 h-6 text-green-500" />
                )}
              </div>
            )}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Select a frame to use as the source image for video generation
      </p>
    </div>
  );
};
