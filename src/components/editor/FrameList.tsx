import { useState } from 'react';
import { motion, Reorder } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  Scissors, 
  Merge, 
  Copy, 
  Trash2, 
  Lock, 
  Unlock,
  GripVertical,
  Clock,
  Image,
  Video
} from 'lucide-react';
import { VideoFrame } from '@/types/videoEditor';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface FrameListProps {
  frames: VideoFrame[];
  selectedFrameId: string | null;
  onSelectFrame: (frameId: string) => void;
  onSplitFrame: (frameId: string) => void;
  onMergeFrames: (frameId: string, direction: 'prev' | 'next') => void;
  onDuplicateFrame: (frameId: string) => void;
  onDeleteFrame: (frameId: string) => void;
  onReorderFrames: (frameId: string, newOrder: number) => void;
  onToggleLock: (frameId: string) => void;
}

export const FrameList = ({
  frames,
  selectedFrameId,
  onSelectFrame,
  onSplitFrame,
  onMergeFrames,
  onDuplicateFrame,
  onDeleteFrame,
  onReorderFrames,
  onToggleLock,
}: FrameListProps) => {
  const [draggedFrame, setDraggedFrame] = useState<string | null>(null);
  
  const sortedFrames = [...frames].sort((a, b) => a.order - b.order);

  const handleReorder = (newOrder: VideoFrame[]) => {
    newOrder.forEach((frame, index) => {
      if (frame.order !== index) {
        onReorderFrames(frame.id, index);
      }
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border/50">
        <h2 className="font-semibold text-foreground">Frames</h2>
        <p className="text-xs text-muted-foreground mt-1">
          {frames.length} frame{frames.length !== 1 ? 's' : ''} • 
          {' '}{frames.reduce((acc, f) => acc + f.duration, 0).toFixed(1)}s łącznie
        </p>
      </div>

      {/* Frame list */}
      <div className="flex-1 overflow-y-auto p-2">
        <Reorder.Group 
          axis="y" 
          values={sortedFrames} 
          onReorder={handleReorder}
          className="space-y-2"
        >
          {sortedFrames.map((frame, index) => (
            <Reorder.Item
              key={frame.id}
              value={frame}
              dragListener={!frame.isLocked}
              onDragStart={() => setDraggedFrame(frame.id)}
              onDragEnd={() => setDraggedFrame(null)}
            >
              <ContextMenu>
                <ContextMenuTrigger>
                  <motion.div
                    layout
                    className={cn(
                      'group relative rounded-lg border transition-all cursor-pointer',
                      selectedFrameId === frame.id
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-border/50 bg-card hover:border-primary/30 hover:bg-muted/50',
                      frame.isLocked && 'opacity-70',
                      draggedFrame === frame.id && 'shadow-lg scale-[1.02]'
                    )}
                    onClick={() => onSelectFrame(frame.id)}
                    whileHover={{ scale: frame.isLocked ? 1 : 1.01 }}
                    whileTap={{ scale: frame.isLocked ? 1 : 0.99 }}
                  >
                    <div className="p-3">
                      <div className="flex items-start gap-2">
                        {/* Drag handle */}
                        <div 
                          className={cn(
                            'mt-0.5 text-muted-foreground/50',
                            frame.isLocked ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
                          )}
                        >
                          <GripVertical className="w-4 h-4" />
                        </div>

                        {/* Frame content */}
                        <div className="flex-1 min-w-0">
                          {/* Frame number and media type */}
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium text-primary">
                              #{index + 1}
                            </span>
                            <Tooltip>
                              <TooltipTrigger>
                                {frame.mediaType === 'video' ? (
                                  <Video className="w-3 h-3 text-muted-foreground" />
                                ) : (
                                  <Image className="w-3 h-3 text-muted-foreground" />
                                )}
                              </TooltipTrigger>
                              <TooltipContent>
                                {frame.mediaType === 'video' ? 'Wideo' : 'Obraz'}
                              </TooltipContent>
                            </Tooltip>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              {frame.duration.toFixed(1)}s
                            </div>
                            {frame.isLocked && (
                              <Lock className="w-3 h-3 text-amber-500" />
                            )}
                          </div>

                          {/* Text preview */}
                          <p className="text-sm text-foreground line-clamp-2 leading-snug">
                            {frame.text || <span className="text-muted-foreground italic">Pusty frame</span>}
                          </p>

                          {/* Motion/transition info */}
                          {(frame.motion.type !== 'static' || frame.transition !== 'cut') && (
                            <div className="flex items-center gap-2 mt-2">
                              {frame.motion.type !== 'static' && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/20 text-accent-foreground">
                                  {frame.motion.type}
                                </span>
                              )}
                              {frame.transition !== 'cut' && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary/50 text-secondary-foreground">
                                  {frame.transition}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quick actions on hover */}
                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleLock(frame.id);
                            }}
                          >
                            {frame.isLocked ? (
                              <Unlock className="w-3 h-3" />
                            ) : (
                              <Lock className="w-3 h-3" />
                            )}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {frame.isLocked ? 'Odblokuj' : 'Zablokuj'}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </motion.div>
                </ContextMenuTrigger>

                <ContextMenuContent>
                  <ContextMenuItem onClick={() => onSplitFrame(frame.id)} disabled={frame.isLocked}>
                    <Scissors className="w-4 h-4 mr-2" />
                    Podziel
                  </ContextMenuItem>
                  <ContextMenuItem 
                    onClick={() => onMergeFrames(frame.id, 'prev')} 
                    disabled={frame.isLocked || index === 0}
                  >
                    <Merge className="w-4 h-4 mr-2" />
                    Połącz z poprzednim
                  </ContextMenuItem>
                  <ContextMenuItem 
                    onClick={() => onMergeFrames(frame.id, 'next')} 
                    disabled={frame.isLocked || index === sortedFrames.length - 1}
                  >
                    <Merge className="w-4 h-4 mr-2 rotate-180" />
                    Połącz z następnym
                  </ContextMenuItem>
                  <ContextMenuSeparator />
                  <ContextMenuItem onClick={() => onDuplicateFrame(frame.id)}>
                    <Copy className="w-4 h-4 mr-2" />
                    Duplikuj
                  </ContextMenuItem>
                  <ContextMenuItem onClick={() => onToggleLock(frame.id)}>
                    {frame.isLocked ? (
                      <>
                        <Unlock className="w-4 h-4 mr-2" />
                        Odblokuj
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 mr-2" />
                        Zablokuj
                      </>
                    )}
                  </ContextMenuItem>
                  <ContextMenuSeparator />
                  <ContextMenuItem 
                    onClick={() => onDeleteFrame(frame.id)}
                    disabled={frame.isLocked || frames.length <= 1}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Usuń
                  </ContextMenuItem>
                </ContextMenuContent>
              </ContextMenu>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      </div>

      {/* Actions footer */}
      <div className="p-3 border-t border-border/50 bg-muted/30">
        <p className="text-[10px] text-muted-foreground text-center">
          Przeciągnij, aby zmienić kolejność • Kliknij prawym, aby więcej opcji
        </p>
      </div>
    </div>
  );
};
