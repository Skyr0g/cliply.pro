import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Share2, RefreshCw, Save, Instagram, Music2, Check, Loader2, Eraser } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { resizeImage, resizeVideo, downloadBlob, SOCIAL_PRESETS } from '@/lib/imageUtils';

interface ResultActionsProps {
  resultUrl: string;
  contentType: 'image' | 'video';
  onRegenerate: () => void;
  onSaveToFolder: () => void;
  onMagicEraser?: () => void;
  isRegenerating?: boolean;
}

type ShareFormat = {
  platform: 'instagram' | 'tiktok';
  format: 'post' | 'story' | 'reel' | 'video';
  width: number;
  height: number;
  label: string;
};

const SHARE_FORMATS: ShareFormat[] = [
  { platform: 'instagram', format: 'post', ...SOCIAL_PRESETS.instagram.post },
  { platform: 'instagram', format: 'story', ...SOCIAL_PRESETS.instagram.story },
  { platform: 'instagram', format: 'reel', ...SOCIAL_PRESETS.instagram.reel },
  { platform: 'tiktok', format: 'video', ...SOCIAL_PRESETS.tiktok.video },
];

export const ResultActions = ({
  resultUrl,
  contentType,
  onRegenerate,
  onSaveToFolder,
  onMagicEraser,
  isRegenerating,
}: ResultActionsProps) => {
  const [processingFormat, setProcessingFormat] = useState<string | null>(null);

  const handleDownload = async () => {
    try {
      const response = await fetch(resultUrl);
      const blob = await response.blob();
      downloadBlob(blob, `reely-${Date.now()}.${contentType === 'video' ? 'mp4' : 'png'}`);
      toast.success('File downloaded');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download file');
    }
  };

  const handleShare = async (format: ShareFormat) => {
    const formatKey = `${format.platform}-${format.format}`;
    setProcessingFormat(formatKey);

    try {
      toast.info(`Preparing ${format.label} (${format.width}x${format.height})...`);

      if (contentType === 'image') {
        // Resize image to target dimensions
        const resizedBlob = await resizeImage(resultUrl, {
          width: format.width,
          height: format.height,
          fit: 'cover',
          background: '#000000',
        });

        const filename = `reely-${format.platform}-${format.format}-${Date.now()}.png`;
        downloadBlob(resizedBlob, filename);

        toast.success(
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-green-500" />
            <span>
              Image resized to {format.width}x{format.height} and downloaded!
            </span>
          </div>
        );
      } else {
        // For video, create thumbnail and download
        const result = await resizeVideo(resultUrl, {
          width: format.width,
          height: format.height,
          fit: 'cover',
          background: '#000000',
        });

        // Download video
        const filename = `reely-${format.platform}-${format.format}-${Date.now()}.mp4`;
        downloadBlob(result.blob, filename);

        toast.success(
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              Video downloaded!
            </span>
            <span className="text-xs text-muted-foreground">
              Recommended dimensions: {format.width}x{format.height}
            </span>
          </div>
        );
      }
    } catch (error) {
      console.error('Share error:', error);
      toast.error('Failed to prepare file');
    } finally {
      setProcessingFormat(null);
    }
  };

  const isProcessing = processingFormat !== null;

  return (
    <div className="flex flex-wrap gap-3">
      {/* Regenerate */}
      <Button
        variant="outline"
        onClick={onRegenerate}
        disabled={isRegenerating || isProcessing}
        className="flex-1 min-w-[140px]"
      >
        <RefreshCw className={`w-4 h-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
        {isRegenerating ? 'Generating...' : 'Regenerate'}
      </Button>

      {/* Download original */}
      <Button
        variant="outline"
        onClick={handleDownload}
        disabled={isProcessing}
        className="flex-1 min-w-[100px]"
      >
        <Download className="w-4 h-4 mr-2" />
        Download
      </Button>

      {/* Magic Eraser - for images only */}
      {contentType === 'image' && onMagicEraser && (
        <Button
          variant="outline"
          onClick={onMagicEraser}
          disabled={isProcessing || isRegenerating}
          className="flex-1 min-w-[130px]"
        >
          <Eraser className="w-4 h-4 mr-2" />
          Magic Eraser
        </Button>
      )}

      {/* Save to folder */}
      <Button
        variant="outline"
        onClick={onSaveToFolder}
        disabled={isProcessing}
        className="flex-1 min-w-[100px]"
      >
        <Save className="w-4 h-4 mr-2" />
        Save
      </Button>

      {/* Share dropdown with resize options */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            className="flex-1 min-w-[120px] bg-gradient-to-r from-primary to-accent hover:opacity-90"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            Image will be resized to selected format
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          {/* Instagram options */}
          <DropdownMenuLabel className="flex items-center gap-2 text-sm">
            <Instagram className="w-4 h-4" />
            Instagram
          </DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => handleShare(SHARE_FORMATS[0])}
            disabled={processingFormat === 'instagram-post'}
            className="cursor-pointer pl-8"
          >
            {processingFormat === 'instagram-post' ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            <span className="flex-1">Post</span>
            <span className="text-xs text-muted-foreground">1080×1080</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleShare(SHARE_FORMATS[1])}
            disabled={processingFormat === 'instagram-story'}
            className="cursor-pointer pl-8"
          >
            {processingFormat === 'instagram-story' ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            <span className="flex-1">Story</span>
            <span className="text-xs text-muted-foreground">1080×1920</span>
          </DropdownMenuItem>
          {contentType === 'video' && (
            <DropdownMenuItem
              onClick={() => handleShare(SHARE_FORMATS[2])}
              disabled={processingFormat === 'instagram-reel'}
              className="cursor-pointer pl-8"
            >
              {processingFormat === 'instagram-reel' ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              <span className="flex-1">Reel</span>
              <span className="text-xs text-muted-foreground">1080×1920</span>
            </DropdownMenuItem>
          )}
          
          <DropdownMenuSeparator />
          
          {/* TikTok options */}
          <DropdownMenuLabel className="flex items-center gap-2 text-sm">
            <Music2 className="w-4 h-4" />
            TikTok
          </DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => handleShare(SHARE_FORMATS[3])}
            disabled={processingFormat === 'tiktok-video'}
            className="cursor-pointer pl-8"
          >
            {processingFormat === 'tiktok-video' ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            <span className="flex-1">Video</span>
            <span className="text-xs text-muted-foreground">1080×1920</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};