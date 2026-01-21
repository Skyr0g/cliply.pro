import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Share2, RefreshCw, Save, Instagram, Music2, Loader2, Eraser } from 'lucide-react';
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
import { SchedulePostDialog } from '@/components/social/SchedulePostDialog';

interface ResultActionsProps {
  resultUrl: string;
  contentType: 'image' | 'video';
  onRegenerate: () => void;
  onSaveToFolder: () => void;
  onMagicEraser?: () => void;
  isRegenerating?: boolean;
  projectId?: string;
  projectName?: string;
  thumbnailUrl?: string;
}

type DownloadFormat = {
  platform: 'instagram' | 'tiktok';
  format: 'post' | 'story' | 'reel' | 'video';
  width: number;
  height: number;
  label: string;
};

const DOWNLOAD_FORMATS: DownloadFormat[] = [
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
  projectId,
  projectName,
  thumbnailUrl,
}: ResultActionsProps) => {
  const [processingFormat, setProcessingFormat] = useState<string | null>(null);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);

  const handleDownload = async () => {
    try {
      const response = await fetch(resultUrl);
      const blob = await response.blob();
      downloadBlob(blob, `cliply-${Date.now()}.${contentType === 'video' ? 'mp4' : 'png'}`);
      toast.success('Plik pobrany');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Nie udało się pobrać pliku');
    }
  };

  const handleDownloadForPlatform = async (format: DownloadFormat) => {
    const formatKey = `${format.platform}-${format.format}`;
    setProcessingFormat(formatKey);

    try {
      toast.info(`Przygotowywanie ${format.label} (${format.width}x${format.height})...`);

      if (contentType === 'image') {
        const resizedBlob = await resizeImage(resultUrl, {
          width: format.width,
          height: format.height,
          fit: 'cover',
          background: '#000000',
        });

        const filename = `cliply-${format.platform}-${format.format}-${Date.now()}.png`;
        downloadBlob(resizedBlob, filename);
        toast.success(`Obraz przeskalowany do ${format.width}x${format.height} i pobrany!`);
      } else {
        const result = await resizeVideo(resultUrl, {
          width: format.width,
          height: format.height,
          fit: 'cover',
          background: '#000000',
        });

        const filename = `cliply-${format.platform}-${format.format}-${Date.now()}.mp4`;
        downloadBlob(result.blob, filename);
        toast.success(`Wideo pobrane! Zalecane wymiary: ${format.width}x${format.height}`);
      }
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Nie udało się przygotować pliku');
    } finally {
      setProcessingFormat(null);
    }
  };

  const handleShare = () => {
    if (!projectId) {
      toast.error('Najpierw zapisz projekt, aby móc go opublikować');
      return;
    }
    setShowScheduleDialog(true);
  };

  const isProcessing = processingFormat !== null;

  return (
    <>
      <div className="flex flex-wrap gap-3">
        {/* Regenerate */}
        <Button
          variant="outline"
          onClick={onRegenerate}
          disabled={isRegenerating || isProcessing}
          className="flex-1 min-w-[140px]"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
          {isRegenerating ? 'Generowanie...' : 'Regeneruj'}
        </Button>

        {/* Download dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              disabled={isProcessing}
              className="flex-1 min-w-[120px]"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Przetwarzanie...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Pobierz
                </>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuItem onClick={handleDownload} className="cursor-pointer">
              <Download className="w-4 h-4 mr-2" />
              <span className="flex-1">Oryginał</span>
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Przeskaluj do formatu
            </DropdownMenuLabel>
            
            {/* Instagram options */}
            <DropdownMenuLabel className="flex items-center gap-2 text-sm">
              <Instagram className="w-4 h-4" />
              Instagram
            </DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => handleDownloadForPlatform(DOWNLOAD_FORMATS[0])}
              disabled={processingFormat === 'instagram-post'}
              className="cursor-pointer pl-8"
            >
              {processingFormat === 'instagram-post' && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              <span className="flex-1">Post</span>
              <span className="text-xs text-muted-foreground">1080×1080</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleDownloadForPlatform(DOWNLOAD_FORMATS[1])}
              disabled={processingFormat === 'instagram-story'}
              className="cursor-pointer pl-8"
            >
              {processingFormat === 'instagram-story' && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              <span className="flex-1">Story</span>
              <span className="text-xs text-muted-foreground">1080×1920</span>
            </DropdownMenuItem>
            {contentType === 'video' && (
              <DropdownMenuItem
                onClick={() => handleDownloadForPlatform(DOWNLOAD_FORMATS[2])}
                disabled={processingFormat === 'instagram-reel'}
                className="cursor-pointer pl-8"
              >
                {processingFormat === 'instagram-reel' && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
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
              onClick={() => handleDownloadForPlatform(DOWNLOAD_FORMATS[3])}
              disabled={processingFormat === 'tiktok-video'}
              className="cursor-pointer pl-8"
            >
              {processingFormat === 'tiktok-video' && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              <span className="flex-1">Video</span>
              <span className="text-xs text-muted-foreground">1080×1920</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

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
          Zapisz
        </Button>

        {/* Share - opens schedule dialog */}
        <Button
          className="flex-1 min-w-[120px] bg-gradient-to-r from-primary to-accent hover:opacity-90"
          onClick={handleShare}
          disabled={isProcessing}
        >
          <Share2 className="w-4 h-4 mr-2" />
          Udostępnij
        </Button>
      </div>

      {/* Schedule Post Dialog */}
      {projectId && (
        <SchedulePostDialog
          open={showScheduleDialog}
          onOpenChange={setShowScheduleDialog}
          projectId={projectId}
          projectName={projectName || 'Projekt'}
          thumbnailUrl={thumbnailUrl || resultUrl}
          onScheduled={() => {
            toast.success('Post zaplanowany!');
          }}
        />
      )}
    </>
  );
};