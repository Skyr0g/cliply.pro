import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Maximize2, 
  Minimize2, 
  Play,
  Pause,
  Volume2,
  VolumeX,
  Download,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { CaptionConfig } from './CaptionSettings';
import { motion, AnimatePresence } from 'framer-motion';

interface VideoWithNarrationProps {
  videoSrc: string;
  audioSrc?: string | null;
  script?: string;
  captionConfig?: CaptionConfig | null;
  className?: string;
  onMergeComplete?: (mergedUrl: string) => void;
}

interface CaptionWord {
  word: string;
  start: number;
  end: number;
}

export const VideoWithNarration = ({ 
  videoSrc, 
  audioSrc,
  script,
  captionConfig,
  className,
  onMergeComplete
}: VideoWithNarrationProps) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentCaption, setCurrentCaption] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const captionWordsRef = useRef<CaptionWord[]>([]);

  // Parse script into timed captions (simple word-by-word timing)
  useEffect(() => {
    if (!script || !duration) return;
    
    const words = script.split(/\s+/).filter(w => w.length > 0);
    const wordDuration = duration / words.length;
    
    captionWordsRef.current = words.map((word, index) => ({
      word,
      start: index * wordDuration,
      end: (index + 1) * wordDuration,
    }));
  }, [script, duration]);

  // Update current caption based on time
  useEffect(() => {
    if (!captionConfig?.enabled || !captionWordsRef.current.length) {
      setCurrentCaption('');
      return;
    }

    const words = captionWordsRef.current;
    const activeWords: string[] = [];
    
    // Show 4-6 words at a time for readability
    const wordsToShow = 5;
    let startIndex = 0;
    
    for (let i = 0; i < words.length; i++) {
      if (currentTime >= words[i].start && currentTime < words[i].end) {
        startIndex = Math.max(0, i - Math.floor(wordsToShow / 2));
        break;
      }
    }
    
    for (let i = startIndex; i < Math.min(startIndex + wordsToShow, words.length); i++) {
      if (words[i]) {
        activeWords.push(words[i].word);
      }
    }
    
    setCurrentCaption(activeWords.join(' '));
  }, [currentTime, captionConfig?.enabled]);

  // Sync video and audio playback
  const syncPlayback = useCallback(() => {
    if (!videoRef.current || !audioRef.current || !audioSrc) return;
    
    // Stop audio if video has ended or is paused
    if (videoRef.current.paused || videoRef.current.ended) {
      if (!audioRef.current.paused) {
        audioRef.current.pause();
      }
      return;
    }
    
    const timeDiff = Math.abs(videoRef.current.currentTime - audioRef.current.currentTime);
    if (timeDiff > 0.1) {
      audioRef.current.currentTime = videoRef.current.currentTime;
    }
  }, [audioSrc]);

  // Handle play/pause
  const togglePlayback = useCallback(async () => {
    if (!videoRef.current) return;

    if (isPlaying) {
      videoRef.current.pause();
      audioRef.current?.pause();
    } else {
      await videoRef.current.play();
      if (audioSrc && audioRef.current) {
        audioRef.current.currentTime = videoRef.current.currentTime;
        await audioRef.current.play();
      }
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying, audioSrc]);

  // Handle time update
  const handleTimeUpdate = useCallback(() => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
    syncPlayback();
  }, [syncPlayback]);

  // Handle loaded metadata
  const handleLoadedMetadata = useCallback(() => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  }, []);

  // Handle video end
  const handleVideoEnd = useCallback(() => {
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  }, []);

  // Listen for fullscreen changes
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

  const toggleMute = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
    }
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
    setIsMuted(!isMuted);
  }, [isMuted]);

  // Seek functionality
  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current || !duration) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * duration;
    
    videoRef.current.currentTime = newTime;
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  }, [duration]);

  // Get caption styles based on config
  const getCaptionStyles = () => {
    if (!captionConfig) return {};
    
    const baseStyles: React.CSSProperties = {
      fontSize: `${captionConfig.fontSize}px`,
      color: captionConfig.color,
      backgroundColor: captionConfig.backgroundColor !== 'transparent' 
        ? `${captionConfig.backgroundColor}CC` 
        : 'transparent',
      padding: captionConfig.backgroundColor !== 'transparent' ? '8px 16px' : '0',
      borderRadius: '8px',
      textAlign: 'center' as const,
      maxWidth: '80%',
    };

    switch (captionConfig.style) {
      case 'bold':
        return { ...baseStyles, fontWeight: 700, textShadow: '2px 2px 4px rgba(0,0,0,0.8)' };
      case 'highlight':
        return { ...baseStyles, backgroundColor: captionConfig.color, color: '#000', fontWeight: 600 };
      case 'karaoke':
        return { ...baseStyles, fontWeight: 700, letterSpacing: '0.05em' };
      case 'minimal':
      default:
        return { ...baseStyles, fontWeight: 400, textShadow: '1px 1px 2px rgba(0,0,0,0.6)' };
    }
  };

  const getCaptionPosition = () => {
    switch (captionConfig?.position) {
      case 'top':
        return 'top-8';
      case 'center':
        return 'top-1/2 -translate-y-1/2';
      case 'bottom':
      default:
        return 'bottom-16';
    }
  };

  // Download combined video (opens instructions modal for now)
  const handleExport = async () => {
    setIsExporting(true);
    
    // For now, download video and audio separately with instructions
    // Full FFmpeg-based merging would require a backend service
    try {
      // Download video
      const videoLink = document.createElement('a');
      videoLink.href = videoSrc;
      videoLink.download = 'video.mp4';
      videoLink.click();

      if (audioSrc) {
        // Small delay between downloads
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Download audio
        const audioLink = document.createElement('a');
        audioLink.href = audioSrc;
        audioLink.download = 'narration.mp3';
        audioLink.click();
      }

      onMergeComplete?.(videoSrc);
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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
      {/* Video element */}
      <div className={cn(
        "flex items-center justify-center",
        isFullscreen ? "h-screen" : "h-full w-full"
      )}>
        <video
          ref={videoRef}
          src={videoSrc}
          className="w-full h-full object-contain"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleVideoEnd}
          muted={audioSrc ? true : isMuted} // Mute video if we have narration audio
          playsInline
        />
      </div>

      {/* Hidden audio element for narration */}
      {audioSrc && (
        <audio
          ref={audioRef}
          src={audioSrc}
          muted={isMuted}
        />
      )}

      {/* Captions overlay */}
      <AnimatePresence>
        {captionConfig?.enabled && currentCaption && (
          <motion.div
            key={currentCaption}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute left-1/2 -translate-x-1/2 z-10",
              getCaptionPosition()
            )}
            style={getCaptionStyles()}
          >
            {currentCaption}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom controls */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
        {/* Progress bar */}
        <div 
          className="h-1 bg-white/30 rounded-full mb-3 cursor-pointer"
          onClick={handleSeek}
        >
          <div 
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${(currentTime / duration) * 100}%` }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Play/Pause */}
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 text-white hover:bg-white/20"
              onClick={togglePlayback}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </Button>

            {/* Mute toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 text-white hover:bg-white/20"
              onClick={toggleMute}
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </Button>

            {/* Time display */}
            <span className="text-white text-sm">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            {/* Narration indicator */}
            {audioSrc && (
              <span className="text-xs bg-primary/80 text-primary-foreground px-2 py-1 rounded">
                🎙️ Narracja
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Export button */}
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
              onClick={handleExport}
              disabled={isExporting}
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Download
            </Button>

            {/* Fullscreen toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 text-white hover:bg-white/20"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? (
                <Minimize2 className="w-5 h-5" />
              ) : (
                <Maximize2 className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};