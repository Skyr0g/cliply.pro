import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Maximize2, 
  Minimize2, 
  RectangleHorizontal,
  Square,
  Expand
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface VideoPlayerProps {
  src: string;
  className?: string;
  autoPlay?: boolean;
  loop?: boolean;
  controls?: boolean;
}

type FitMode = 'contain' | 'cover' | '16:9';

export const VideoPlayer = ({ 
  src, 
  className,
  autoPlay = true,
  loop = true,
  controls = true
}: VideoPlayerProps) => {
  const [fitMode, setFitMode] = useState<FitMode>('contain');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Listen for fullscreen changes (e.g., when user presses Escape)
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  const getVideoStyles = (): string => {
    switch (fitMode) {
      case 'contain':
        return 'object-contain';
      case 'cover':
        return 'object-cover';
      case '16:9':
        return 'object-cover';
      default:
        return 'object-contain';
    }
  };

  const getContainerStyles = (): string => {
    if (fitMode === '16:9') {
      return 'aspect-video';
    }
    return 'w-full h-full';
  };

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative bg-black rounded-lg overflow-hidden group",
        isFullscreen ? "fixed inset-0 z-50" : "",
        className
      )}
    >
      <div className={cn(
        "flex items-center justify-center",
        getContainerStyles(),
        isFullscreen ? "h-screen" : "h-full"
      )}>
        <video
          ref={videoRef}
          src={src}
          autoPlay={autoPlay}
          loop={loop}
          controls={controls}
          className={cn(
            "w-full h-full",
            getVideoStyles()
          )}
        />
      </div>

      {/* Fit mode controls */}
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 backdrop-blur-sm rounded-lg p-1">
        <Button
          variant={fitMode === 'contain' ? 'secondary' : 'ghost'}
          size="icon"
          className="h-8 w-8"
          onClick={() => setFitMode('contain')}
          title="Dopasuj (pełny widok)"
        >
          <Minimize2 className="w-4 h-4" />
        </Button>
        <Button
          variant={fitMode === '16:9' ? 'secondary' : 'ghost'}
          size="icon"
          className="h-8 w-8"
          onClick={() => setFitMode('16:9')}
          title="16:9"
        >
          <RectangleHorizontal className="w-4 h-4" />
        </Button>
        <Button
          variant={fitMode === 'cover' ? 'secondary' : 'ghost'}
          size="icon"
          className="h-8 w-8"
          onClick={() => setFitMode('cover')}
          title="Wypełnij"
        >
          <Square className="w-4 h-4" />
        </Button>
        <div className="w-px bg-border mx-1" />
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={toggleFullscreen}
          title="Pełny ekran"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Fit mode label */}
      <div className="absolute bottom-12 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-xs bg-background/80 backdrop-blur-sm px-2 py-1 rounded">
          {fitMode === 'contain' && 'Dopasuj'}
          {fitMode === '16:9' && '16:9'}
          {fitMode === 'cover' && 'Wypełnij'}
        </span>
      </div>
    </div>
  );
};