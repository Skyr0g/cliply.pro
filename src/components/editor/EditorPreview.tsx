import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { VideoProject, ProjectVersion, VideoFrame } from '@/types/videoEditor';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface EditorPreviewProps {
  project: VideoProject | null;
  activeVersion: ProjectVersion | null;
  selectedFrame: VideoFrame | null;
  isPlaying: boolean;
  onTogglePlayback: () => void;
  onSeekToFrame: (frameId: string) => void;
}

export const EditorPreview = ({
  project,
  activeVersion,
  selectedFrame,
  isPlaying,
  onTogglePlayback,
  onSeekToFrame,
}: EditorPreviewProps) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);

  const frames = activeVersion?.frames || [];
  const totalDuration = frames.reduce((acc, f) => acc + f.duration, 0);

  // Calculate frame start times
  const frameStartTimes = frames.reduce<number[]>((acc, frame, i) => {
    const prevTime = i === 0 ? 0 : acc[i - 1] + frames[i - 1].duration;
    acc.push(prevTime);
    return acc;
  }, []);

  // Update current frame based on time
  useEffect(() => {
    if (frames.length === 0) return;
    
    let frameIndex = 0;
    let accumulatedTime = 0;
    
    for (let i = 0; i < frames.length; i++) {
      if (currentTime >= accumulatedTime && currentTime < accumulatedTime + frames[i].duration) {
        frameIndex = i;
        break;
      }
      accumulatedTime += frames[i].duration;
    }
    
    setCurrentFrameIndex(frameIndex);
  }, [currentTime, frames]);

  // Sync with selected frame
  useEffect(() => {
    if (!selectedFrame) return;
    
    const frameIndex = frames.findIndex(f => f.id === selectedFrame.id);
    if (frameIndex !== -1 && frameIndex !== currentFrameIndex) {
      const startTime = frameStartTimes[frameIndex] || 0;
      setCurrentTime(startTime);
      if (videoRef.current) {
        videoRef.current.currentTime = startTime;
      }
    }
  }, [selectedFrame?.id]);

  // Playback control
  useEffect(() => {
    if (!videoRef.current) return;
    
    if (isPlaying) {
      videoRef.current.play();
      audioRef.current?.play();
    } else {
      videoRef.current.pause();
      audioRef.current?.pause();
    }
  }, [isPlaying]);

  // Time update handler
  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  }, []);

  // Navigate frames
  const goToPrevFrame = () => {
    const prevIndex = Math.max(0, currentFrameIndex - 1);
    if (frames[prevIndex]) {
      onSeekToFrame(frames[prevIndex].id);
    }
  };

  const goToNextFrame = () => {
    const nextIndex = Math.min(frames.length - 1, currentFrameIndex + 1);
    if (frames[nextIndex]) {
      onSeekToFrame(frames[nextIndex].id);
    }
  };

  // Fullscreen toggle
  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  // Mute toggle
  const toggleMute = () => {
    if (videoRef.current) videoRef.current.muted = !isMuted;
    if (audioRef.current) audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  // Get caption styles
  const getCaptionStyles = (): React.CSSProperties => {
    if (!activeVersion?.captionStyle) return {};
    
    const style = activeVersion.captionStyle;
    return {
      fontSize: `${style.fontSize}px`,
      color: style.color,
      backgroundColor: style.backgroundColor !== 'transparent' 
        ? `${style.backgroundColor}CC` 
        : 'transparent',
      padding: style.backgroundColor !== 'transparent' ? '8px 16px' : '0',
      borderRadius: '8px',
      textShadow: style.textShadow ? '2px 2px 4px rgba(0,0,0,0.8)' : 'none',
      fontFamily: style.font,
    };
  };

  const getCaptionPosition = () => {
    const pos = selectedFrame?.captionOverride?.position || activeVersion?.captionStyle?.position || 'bottom';
    switch (pos) {
      case 'top': return 'top-8';
      case 'center': return 'top-1/2 -translate-y-1/2';
      default: return 'bottom-20';
    }
  };

  const currentFrame = frames[currentFrameIndex];

  if (!project) {
    return (
      <div className="flex-1 flex items-center justify-center bg-muted/30 text-muted-foreground">
        {t('editor.selectProject')}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Preview area */}
      <div 
        ref={containerRef}
        className="flex-1 flex items-center justify-center bg-black relative"
      >
        {project.sourceVideoUrl ? (
          <>
            <video
              ref={videoRef}
              src={project.sourceVideoUrl}
              className="max-h-full max-w-full object-contain"
              onTimeUpdate={handleTimeUpdate}
              muted={project.narrationAudioUrl ? true : isMuted}
              playsInline
              loop
            />
            
            {project.narrationAudioUrl && (
              <audio
                ref={audioRef}
                src={project.narrationAudioUrl}
                muted={isMuted}
              />
            )}

            {/* Caption overlay */}
            <AnimatePresence>
              {currentFrame && activeVersion?.captionStyle && (
                <motion.div
                  key={currentFrame.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className={cn(
                    "absolute left-1/2 -translate-x-1/2 z-10 text-center max-w-[80%]",
                    getCaptionPosition()
                  )}
                  style={getCaptionStyles()}
                >
                  {currentFrame.text}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Frame indicator */}
            <div className="absolute top-4 left-4 bg-black/60 text-white text-xs px-2 py-1 rounded">
              Frame {currentFrameIndex + 1} / {frames.length}
            </div>
          </>
        ) : (
          <div className="text-muted-foreground text-sm">
            No video to preview
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="h-24 border-t border-border/50 bg-background flex flex-col">
        {/* Frame timeline */}
        <div className="flex-1 flex items-center px-4 gap-1 overflow-x-auto">
          {frames.map((frame, index) => (
            <button
              key={frame.id}
              onClick={() => onSeekToFrame(frame.id)}
              className={cn(
                'h-12 min-w-[60px] rounded border-2 transition-all flex items-center justify-center text-xs font-medium',
                currentFrameIndex === index
                  ? 'border-primary bg-primary/20 text-primary'
                  : selectedFrame?.id === frame.id
                  ? 'border-primary/50 bg-primary/10'
                  : 'border-border bg-muted/50 hover:bg-muted',
                frame.isLocked && 'opacity-60'
              )}
              style={{ 
                flex: `${frame.duration} 0 0`,
                minWidth: `${Math.max(60, frame.duration * 40)}px`
              }}
            >
              <span className="truncate px-1">#{index + 1}</span>
            </button>
          ))}
        </div>

        {/* Controls */}
        <div className="h-12 border-t border-border/50 flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={goToPrevFrame}
              disabled={currentFrameIndex === 0}
            >
              <SkipBack className="w-4 h-4" />
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10"
              onClick={onTogglePlayback}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={goToNextFrame}
              disabled={currentFrameIndex === frames.length - 1}
            >
              <SkipForward className="w-4 h-4" />
            </Button>
          </div>

          <div className="text-sm text-muted-foreground font-mono">
            {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={toggleMute}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
