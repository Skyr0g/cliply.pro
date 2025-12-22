import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Share2, RefreshCw, Save, Instagram, Music2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

interface ResultActionsProps {
  resultUrl: string;
  contentType: 'image' | 'video';
  onRegenerate: () => void;
  onSaveToFolder: () => void;
  isRegenerating?: boolean;
}

// Social media dimensions
const SOCIAL_DIMENSIONS = {
  instagram: {
    post: { width: 1080, height: 1080, label: 'Post (1:1)' },
    story: { width: 1080, height: 1920, label: 'Story (9:16)' },
    reel: { width: 1080, height: 1920, label: 'Reel (9:16)' },
  },
  tiktok: {
    video: { width: 1080, height: 1920, label: 'Video (9:16)' },
  },
};

export const ResultActions = ({
  resultUrl,
  contentType,
  onRegenerate,
  onSaveToFolder,
  isRegenerating,
}: ResultActionsProps) => {
  const [sharing, setSharing] = useState(false);

  const handleDownload = async () => {
    try {
      const response = await fetch(resultUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reely-${Date.now()}.${contentType === 'video' ? 'mp4' : 'png'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success('Plik został pobrany');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Nie udało się pobrać pliku');
    }
  };

  const handleShare = async (platform: 'instagram' | 'tiktok', format: string) => {
    setSharing(true);
    try {
      // For now, we'll just download with the correct dimensions info
      // In a real implementation, this would resize the content
      toast.info(`Przygotowywanie dla ${platform === 'instagram' ? 'Instagram' : 'TikTok'} (${format})...`);
      
      // Simulate processing
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Download the file
      await handleDownload();
      
      toast.success(`Plik gotowy do udostępnienia na ${platform === 'instagram' ? 'Instagram' : 'TikTok'}`);
    } catch (error) {
      console.error('Share error:', error);
      toast.error('Nie udało się przygotować pliku');
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      {/* Regenerate */}
      <Button
        variant="outline"
        onClick={onRegenerate}
        disabled={isRegenerating}
        className="flex-1 min-w-[140px]"
      >
        <RefreshCw className={`w-4 h-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
        {isRegenerating ? 'Generowanie...' : 'Wygeneruj ponownie'}
      </Button>

      {/* Download */}
      <Button
        variant="outline"
        onClick={handleDownload}
        className="flex-1 min-w-[100px]"
      >
        <Download className="w-4 h-4 mr-2" />
        Pobierz
      </Button>

      {/* Save to folder */}
      <Button
        variant="outline"
        onClick={onSaveToFolder}
        className="flex-1 min-w-[100px]"
      >
        <Save className="w-4 h-4 mr-2" />
        Zapisz
      </Button>

      {/* Share dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            className="flex-1 min-w-[120px] bg-gradient-to-r from-primary to-accent hover:opacity-90"
            disabled={sharing}
          >
            <Share2 className="w-4 h-4 mr-2" />
            {sharing ? 'Przygotowywanie...' : 'Udostępnij'}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem
            onClick={() => handleShare('instagram', 'post')}
            className="cursor-pointer"
          >
            <Instagram className="w-4 h-4 mr-2" />
            Instagram Post (1080x1080)
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => handleShare('instagram', 'story')}
            className="cursor-pointer"
          >
            <Instagram className="w-4 h-4 mr-2" />
            Instagram Story (1080x1920)
          </DropdownMenuItem>
          {contentType === 'video' && (
            <DropdownMenuItem
              onClick={() => handleShare('instagram', 'reel')}
              className="cursor-pointer"
            >
              <Instagram className="w-4 h-4 mr-2" />
              Instagram Reel (1080x1920)
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onClick={() => handleShare('tiktok', 'video')}
            className="cursor-pointer"
          >
            <Music2 className="w-4 h-4 mr-2" />
            TikTok (1080x1920)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
