import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { DndContext, DragOverlay, useDraggable, useDroppable, DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { 
  Folder, 
  FolderPlus,
  FolderInput,
  Image as ImageIcon, 
  Video, 
  MoreVertical,
  Trash2,
  Download,
  Share2,
  Calendar,
  Eye,
  Instagram,
  Music2,
  Loader2,
  Pencil,
  Clock,
  XCircle
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { resizeImage, resizeVideo, downloadBlob, SOCIAL_PRESETS } from '@/lib/imageUtils';
import { VideoPlayer } from './VideoPlayer';
import { VideoWithNarration } from './VideoWithNarration';
import { SchedulePostDialog } from '@/components/social/SchedulePostDialog';

interface FolderType {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

interface ProjectMetadata {
  taskId?: string;
  provider?: string;
  progress?: number;
  videoCategory?: string;
  audioUrl?: string;
  [key: string]: unknown;
}

interface ProjectType {
  id: string;
  name: string;
  prompt: string;
  content_type: 'image' | 'video';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result_url: string | null;
  thumbnail_url: string | null;
  created_at: string;
  metadata: ProjectMetadata | null;
}

type LibraryView = 'my-projects' | 'library';

interface ProjectLibraryProps {
  view?: LibraryView;
}

export const ProjectLibrary = ({ view = 'my-projects' }: ProjectLibraryProps) => {
  const navigate = useNavigate();
  const activeView = view;
  const [folders, setFolders] = useState<FolderType[]>([]);
  const [projects, setProjects] = useState<ProjectType[]>([]);
  const [libraryProjects, setLibraryProjects] = useState<ProjectType[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewProject, setPreviewProject] = useState<ProjectType | null>(null);
  const [processingFormat, setProcessingFormat] = useState<string | null>(null);
  const [processingProgress, setProcessingProgress] = useState<Record<string, number>>({});
  const [scheduleProject, setScheduleProject] = useState<ProjectType | null>(null);
  const [newFolderDialogOpen, setNewFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [moveToFolderProject, setMoveToFolderProject] = useState<ProjectType | null>(null);
  const [draggingProject, setDraggingProject] = useState<ProjectType | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollFailuresRef = useRef<Record<string, number>>({});

  const openEditor = (projectId: string) => {
    navigate(`/editor?project=${projectId}`);
  };

  const cancelProcessingProject = async (projectId: string, reason: string) => {
    try {
      await supabase
        .from('projects')
        .update({ status: 'failed', error_message: reason })
        .eq('id', projectId);
      
      // Clean up tracking
      delete pollFailuresRef.current[projectId];
      setProcessingProgress(prev => {
        const next = { ...prev };
        delete next[projectId];
        return next;
      });
      
      loadProjects(selectedFolderId);
    } catch (err) {
      console.error('Failed to cancel project:', err);
    }
  };

  const SHARE_FORMATS = [
    { platform: 'instagram', format: 'post', ...SOCIAL_PRESETS.instagram.post },
    { platform: 'instagram', format: 'story', ...SOCIAL_PRESETS.instagram.story },
    { platform: 'instagram', format: 'reel', ...SOCIAL_PRESETS.instagram.reel },
    { platform: 'tiktok', format: 'video', ...SOCIAL_PRESETS.tiktok.video },
  ];

  useEffect(() => {
    if (activeView === 'my-projects') {
      loadFolders();
      loadProjects();
    } else {
      loadLibraryProjects();
    }
    
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [activeView]);

  useEffect(() => {
    loadProjects(selectedFolderId);
  }, [selectedFolderId]);

  // Poll for processing projects with auto-timeout and error tracking
  const MAX_PROCESSING_AGE_MS_DEFAULT = 15 * 60 * 1000; // 15 minutes
  const MAX_PROCESSING_AGE_MS_SEEDANCE = 30 * 60 * 1000; // 30 minutes for Seedance (slower provider)
  const MAX_CONSECUTIVE_FAILURES = 5;

  const getMaxProcessingAge = (provider?: string) => {
    if (provider === 'seedance') return MAX_PROCESSING_AGE_MS_SEEDANCE;
    return MAX_PROCESSING_AGE_MS_DEFAULT;
  };

  const getEstimatedProgress = (provider: string | undefined, ageMs: number, apiProgress: number) => {
    // Providers that never report granular progress (always return 0 or 50)
    const noGranularProgress = ['seedance', 'sora2', 'higgsfield', 'nanobanana', 'luma', 'shotstack'];
    const isNonGranular = noGranularProgress.includes(provider || '');
    
    // For non-granular providers, always use time-based estimation
    // For granular providers (e.g. Runway), use API progress if it's meaningful
    if (!isNonGranular && apiProgress > 0 && apiProgress < 100) {
      return apiProgress;
    }
    
    // Time-based estimation: smooth progress curve, cap at 95% until truly done
    const maxAge = getMaxProcessingAge(provider);
    const ratio = Math.min(ageMs / maxAge, 1);
    // Use ease-out curve for more natural feeling (fast start, slow end)
    const timeBasedProgress = Math.min(95, Math.round(ratio * 100));
    return Math.max(5, timeBasedProgress); // Start at minimum 5%
  };

  useEffect(() => {
    const processingProjects = projects.filter(p => p.status === 'processing');
    
    if (processingProjects.length > 0) {
      pollingRef.current = setInterval(async () => {
        for (const project of processingProjects) {
          const provider = project.metadata?.provider as string | undefined;
          const maxAge = getMaxProcessingAge(provider);
          
          // Auto-timeout: if project has been processing for too long, mark as failed
          const projectAge = Date.now() - new Date(project.created_at).getTime();
          if (projectAge > maxAge) {
            const timeoutMinutes = Math.round(maxAge / 60000);
            console.warn(`[Polling] Project ${project.id} exceeded max processing time (${Math.round(projectAge / 60000)}min), marking as failed`);
            await cancelProcessingProject(project.id, `Generation timed out after ${timeoutMinutes} minutes`);
            continue;
          }

          if (project.metadata?.taskId && project.metadata?.provider) {
            try {
              const { data, error: fnError } = await supabase.functions.invoke('check-video-status', {
                body: { 
                  taskId: project.metadata.taskId, 
                  provider: project.metadata.provider 
                },
              });

              // Handle edge function errors (500s, network failures)
              if (fnError || !data) {
                const failKey = project.id;
                pollFailuresRef.current[failKey] = (pollFailuresRef.current[failKey] || 0) + 1;
                console.warn(`[Polling] Error for ${project.id} (attempt ${pollFailuresRef.current[failKey]}/${MAX_CONSECUTIVE_FAILURES}):`, fnError);
                
                if (pollFailuresRef.current[failKey] >= MAX_CONSECUTIVE_FAILURES) {
                  console.error(`[Polling] Max failures reached for ${project.id}, marking as failed`);
                  await cancelProcessingProject(project.id, 'Status check failed repeatedly');
                  delete pollFailuresRef.current[failKey];
                }
                continue;
              }

              // Reset failure counter on success
              delete pollFailuresRef.current[project.id];
              
              if (data?.progress) {
                const projectAge = Date.now() - new Date(project.created_at).getTime();
                const estimatedProgress = getEstimatedProgress(provider, projectAge, data.progress);
                setProcessingProgress(prev => ({ ...prev, [project.id]: estimatedProgress }));
              }
              
              if (data?.status === 'SUCCEEDED' && data?.videoUrl) {
                await supabase
                  .from('projects')
                  .update({ 
                    status: 'completed', 
                    result_url: data.videoUrl 
                  })
                  .eq('id', project.id);
                
                toast.success('Video generation complete!');
                loadProjects(selectedFolderId);
              } else if (data?.status === 'FAILED') {
                await cancelProcessingProject(project.id, data.error || 'Video generation failed');
                toast.error(data?.error || 'Video generation failed');
              }
            } catch (err) {
              console.error('Polling error:', err);
              const failKey = project.id;
              pollFailuresRef.current[failKey] = (pollFailuresRef.current[failKey] || 0) + 1;
              
              if (pollFailuresRef.current[failKey] >= MAX_CONSECUTIVE_FAILURES) {
                await cancelProcessingProject(project.id, 'Status check failed repeatedly');
                delete pollFailuresRef.current[failKey];
              }
            }
          } else {
            // No taskId/provider metadata — stuck project, check age
            const projectAge = Date.now() - new Date(project.created_at).getTime();
            if (projectAge > getMaxProcessingAge(provider)) {
              await cancelProcessingProject(project.id, 'Missing task information, generation may have failed to start');
            }
          }
        }
      }, 5000);
    } else if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [projects, selectedFolderId]);

  const loadFolders = async () => {
    try {
      const { data, error } = await supabase
        .from('folders')
        .select('*')
        .order('name');

      if (error) throw error;
      setFolders(data || []);
    } catch (error) {
      console.error('Error loading folders:', error);
    }
  };

  const loadProjects = async (folderId?: string | null) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let query = supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .in('status', ['completed', 'processing'])
        .order('created_at', { ascending: false });

      if (folderId) {
        query = query.eq('folder_id', folderId);
      }

      const { data, error } = await query;

      if (error) throw error;
      
      // Map to our interface
      const mappedProjects: ProjectType[] = (data || []).map(p => ({
        id: p.id,
        name: p.name,
        prompt: p.prompt,
        content_type: p.content_type,
        status: p.status,
        result_url: p.result_url,
        thumbnail_url: p.thumbnail_url,
        created_at: p.created_at,
        metadata: p.metadata as ProjectMetadata | null,
      }));
      
      setProjects(mappedProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLibraryProjects = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('is_public', true)
        .eq('moderation_status', 'approved')
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      
      const mappedProjects: ProjectType[] = (data || []).map(p => ({
        id: p.id,
        name: p.name,
        prompt: p.prompt,
        content_type: p.content_type,
        status: p.status,
        result_url: p.result_url,
        thumbnail_url: p.thumbnail_url,
        created_at: p.created_at,
        metadata: p.metadata as ProjectMetadata | null,
      }));
      
      setLibraryProjects(mappedProjects);
    } catch (error) {
      console.error('Error loading library projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteProject = async (projectId: string) => {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);

      if (error) throw error;

      setProjects(projects.filter(p => p.id !== projectId));
      toast.success('Project deleted');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete project');
    }
  };

  const deleteFolder = async (folderId: string) => {
    try {
      const { error } = await supabase
        .from('folders')
        .delete()
        .eq('id', folderId);

      if (error) throw error;

      setFolders(folders.filter(f => f.id !== folderId));
      if (selectedFolderId === folderId) {
        setSelectedFolderId(null);
      }
      toast.success('Folder deleted');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete folder');
    }
  };

  const createFolder = async () => {
    if (!newFolderName.trim()) return;
    setCreatingFolder(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');
      
      const { error } = await supabase
        .from('folders')
        .insert({ name: newFolderName.trim(), user_id: user.id });

      if (error) throw error;

      toast.success(`Folder "${newFolderName}" created`);
      setNewFolderName('');
      setNewFolderDialogOpen(false);
      loadFolders();
    } catch (error) {
      console.error('Error creating folder:', error);
      toast.error('Failed to create folder');
    } finally {
      setCreatingFolder(false);
    }
  };

  const moveProjectToFolder = async (projectId: string, folderId: string | null) => {
    try {
      const { error } = await supabase
        .from('projects')
        .update({ folder_id: folderId })
        .eq('id', projectId);

      if (error) throw error;

      const folderName = folderId ? folders.find(f => f.id === folderId)?.name : 'All projects';
      toast.success(`Moved to "${folderName}"`);
      setMoveToFolderProject(null);
      loadProjects(selectedFolderId);
    } catch (error) {
      console.error('Error moving project:', error);
      toast.error('Failed to move project');
    }
  };

  const downloadProject = async (project: ProjectType) => {
    if (!project.result_url) return;
    const ext = project.content_type === 'video' ? 'mp4' : 'png';
    const filename = `${project.name}.${ext}`;

    try {
      const response = await fetch(project.result_url);
      const blob = await response.blob();

      // On mobile, try Web Share API to save to gallery
      if (navigator.share && navigator.canShare) {
        try {
          const file = new File([blob], filename, { type: blob.type });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: project.name });
            return;
          }
        } catch (err) {
          if ((err as Error).name === 'AbortError') return; // user cancelled
          console.warn('Web Share failed, falling back to download:', err);
        }
      }

      // Fallback: regular download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success('File downloaded');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download file');
    }
  };

  const handleShare = async (project: ProjectType, shareFormat: typeof SHARE_FORMATS[0]) => {
    if (!project.result_url) return;
    
    const formatKey = `${project.id}-${shareFormat.platform}-${shareFormat.format}`;
    setProcessingFormat(formatKey);

    try {
      toast.info(`Preparing ${shareFormat.label} (${shareFormat.width}x${shareFormat.height})...`);

      if (project.content_type === 'image') {
        const resizedBlob = await resizeImage(project.result_url, {
          width: shareFormat.width,
          height: shareFormat.height,
          fit: 'cover',
          background: '#000000',
        });

        const filename = `${project.name}-${shareFormat.platform}-${shareFormat.format}.png`;
        downloadBlob(resizedBlob, filename);
        toast.success(`Image resized to ${shareFormat.width}x${shareFormat.height} and downloaded!`);
      } else {
        const result = await resizeVideo(project.result_url, {
          width: shareFormat.width,
          height: shareFormat.height,
          fit: 'cover',
          background: '#000000',
        });

        const filename = `${project.name}-${shareFormat.platform}-${shareFormat.format}.mp4`;
        downloadBlob(result.blob, filename);
        toast.success(`Video downloaded! Recommended dimensions: ${shareFormat.width}x${shareFormat.height}`);
      }
    } catch (error) {
      console.error('Share error:', error);
      toast.error('Failed to prepare file');
    } finally {
      setProcessingFormat(null);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const project = projects.find(p => p.id === event.active.id);
    setDraggingProject(project || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setDraggingProject(null);
    const { active, over } = event;
    if (!over) return;
    const projectId = active.id as string;
    const targetFolderId = over.id === 'folder-all' ? null : (over.id as string).replace('folder-', '');
    moveProjectToFolder(projectId, targetFolderId === 'all' ? null : targetFolderId);
  };

  return (
    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
    <div className="space-y-6">
      {/* Preview Dialog */}
      <Dialog open={!!previewProject} onOpenChange={(open) => !open && setPreviewProject(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {previewProject?.content_type === 'video' ? (
                <Video className="w-5 h-5" />
              ) : (
                <ImageIcon className="w-5 h-5" />
              )}
              {previewProject?.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="relative flex-1 min-h-[300px] max-h-[60vh] rounded-lg overflow-hidden bg-muted">
            {previewProject?.result_url && (
              (() => {
                const url = previewProject.result_url || '';
                const isActualVideo = /\.(mp4|webm|mov|avi|mkv)(\?|$)/i.test(url);
                const hasAudio = !!previewProject.metadata?.audioUrl;

                if (previewProject.content_type === 'video' && isActualVideo) {
                  return hasAudio ? (
                    <VideoWithNarration
                      videoSrc={url}
                      audioSrc={previewProject.metadata!.audioUrl!}
                      className="w-full h-full"
                    />
                  ) : (
                    <VideoPlayer
                      src={url}
                      className="w-full h-full"
                      autoPlay
                      loop
                      controls
                    />
                  );
                }

                return (
                  <img
                    src={url}
                    alt={previewProject.name}
                    className="w-full h-full object-contain"
                  />
                );
              })()
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-4">
            {previewProject?.content_type === 'video' && (
              <Button
                variant="outline"
                onClick={() => {
                  setPreviewProject(null);
                  previewProject && openEditor(previewProject.id);
                }}
              >
              <Pencil className="w-4 h-4 mr-2" />
                Edit
              </Button>
            )}
            
            {/* Download dropdown with size options */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  {processingFormat ? (
                    <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72 bg-popover">
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  Original size
                </DropdownMenuLabel>
                <DropdownMenuItem 
                  onClick={() => previewProject && downloadProject(previewProject)} 
                  className="cursor-pointer"
                >
                  <Download className="w-4 h-4 mr-2" />
                  <span className="flex-1">Original size</span>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  Social Media formats
                </DropdownMenuLabel>
                
                {/* Instagram options */}
                <DropdownMenuLabel className="flex items-center gap-2 text-sm font-medium">
                  <Instagram className="w-4 h-4 text-primary" />
                  Instagram
                </DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => previewProject && handleShare(previewProject, SHARE_FORMATS[0])}
                  className="cursor-pointer pl-8"
                >
                  <span className="flex-1">Post (square)</span>
                  <span className="text-xs text-muted-foreground">1080×1080</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => previewProject && handleShare(previewProject, SHARE_FORMATS[1])}
                  className="cursor-pointer pl-8"
                >
                  <span className="flex-1">Story / Reel</span>
                  <span className="text-xs text-muted-foreground">1080×1920</span>
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                {/* TikTok options */}
                <DropdownMenuLabel className="flex items-center gap-2 text-sm font-medium">
                  <Music2 className="w-4 h-4" />
                  TikTok
                </DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => previewProject && handleShare(previewProject, SHARE_FORMATS[3])}
                  className="cursor-pointer pl-8"
                >
                  <span className="flex-1">Portrait (9:16)</span>
                  <span className="text-xs text-muted-foreground">1080×1920</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Share button - opens scheduling dialog */}
            <Button
              className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90"
              onClick={() => {
                setScheduleProject(previewProject);
                setPreviewProject(null);
              }}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
          </div>

          <div className="text-sm text-muted-foreground pt-2">
            <p><strong>Prompt:</strong> {previewProject?.prompt}</p>
            <p className="flex items-center gap-1 mt-1">
              <Calendar className="w-3 h-3" />
              {previewProject && format(new Date(previewProject.created_at), 'd MMMM yyyy, HH:mm')}
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Schedule Post Dialog */}
      <SchedulePostDialog
        open={!!scheduleProject}
        onOpenChange={(open) => !open && setScheduleProject(null)}
        projectId={scheduleProject?.id || ''}
        projectName={scheduleProject?.name || ''}
        thumbnailUrl={scheduleProject?.thumbnail_url || scheduleProject?.result_url || undefined}
        mediaUrl={scheduleProject?.result_url || scheduleProject?.thumbnail_url || undefined}
        onScheduled={() => setScheduleProject(null)}
      />

      {/* New Folder Dialog */}
      <Dialog open={newFolderDialogOpen} onOpenChange={setNewFolderDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderPlus className="w-5 h-5" />
              New Folder
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="folder-name">Folder name</Label>
            <Input
              id="folder-name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="e.g. Social Media, Products..."
              onKeyDown={(e) => e.key === 'Enter' && createFolder()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewFolderDialogOpen(false)}>Cancel</Button>
            <Button onClick={createFolder} disabled={!newFolderName.trim() || creatingFolder}>
              {creatingFolder ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Move to Folder Dialog */}
      <Dialog open={!!moveToFolderProject} onOpenChange={(open) => !open && setMoveToFolderProject(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FolderInput className="w-5 h-5" />
              Move to folder
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <button
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-left text-sm"
              onClick={() => moveToFolderProject && moveProjectToFolder(moveToFolderProject.id, null)}
            >
              <Folder className="w-4 h-4 text-muted-foreground" />
              <span>All projects (no folder)</span>
            </button>
            {folders.map(folder => (
              <button
                key={folder.id}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-left text-sm"
                onClick={() => moveToFolderProject && moveProjectToFolder(moveToFolderProject.id, folder.id)}
              >
                <Folder className="w-4 h-4 text-primary" />
                <span>{folder.name}</span>
              </button>
            ))}
            {folders.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No folders yet. Create one first.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>


      {activeView === 'my-projects' && (
        <>
          <div className="flex gap-2 overflow-x-auto pb-2">
            <DroppableFolder id="folder-all" isActive={!selectedFolderId} onClick={() => setSelectedFolderId(null)} label="All" isDragging={!!draggingProject} />
            {folders.map(folder => (
              <div key={folder.id} className="relative group">
                <DroppableFolder
                  id={`folder-${folder.id}`}
                  isActive={selectedFolderId === folder.id}
                  onClick={() => setSelectedFolderId(folder.id)}
                  label={folder.name}
                  isDragging={!!draggingProject}
                />
                <button
                  onClick={() => deleteFolder(folder.id)}
                  className="absolute -top-2 -right-2 p-1 bg-destructive rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3 h-3 text-destructive-foreground" />
                </button>
              </div>
            ))}
            <button
              onClick={() => setNewFolderDialogOpen(true)}
              className="px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary"
            >
              <FolderPlus className="w-4 h-4" />
              New Folder
            </button>
          </div>

          {/* My Projects grid */}
          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="aspect-square bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4 mx-auto">
                <ImageIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">No projects</h3>
              <p className="text-muted-foreground">
                {selectedFolderId
                  ? 'This folder is empty'
                  : 'Start creating to see your projects here'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
              {projects.map((project, index) => (
                <DraggableProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  processingProgress={processingProgress}
                  onPreview={() => project.status === 'completed' && setPreviewProject(project)}
                  onCancel={() => {
                    cancelProcessingProject(project.id, 'Cancelled by user');
                    toast.info('Generation cancelled');
                  }}
                  onDownload={() => downloadProject(project)}
                  onEdit={() => openEditor(project.id)}
                  onMoveToFolder={() => setMoveToFolderProject(project)}
                  onShare={(fmt) => handleShare(project, fmt)}
                  onDelete={() => deleteProject(project.id)}
                  onSchedule={() => setScheduleProject(project)}
                  shareFormats={SHARE_FORMATS}
                />
              ))}
            </div>
      )}
        </>
      )}

      {activeView === 'library' && (
        <>
          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="aspect-square bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : libraryProjects.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4 mx-auto">
                <ImageIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">Library is empty</h3>
              <p className="text-muted-foreground">
                Public projects from the community will appear here
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
              {libraryProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="group relative aspect-square rounded-xl overflow-hidden border border-border bg-card cursor-pointer"
                  onClick={() => setPreviewProject(project)}
                >
                  {(project.thumbnail_url || project.result_url) ? (
                    <>
                      {project.content_type === 'video' && project.thumbnail_url ? (
                        <img src={project.thumbnail_url} alt={project.name} className="w-full h-full object-cover pointer-events-none" />
                      ) : project.content_type === 'video' ? (
                        <video src={project.result_url!} className="w-full h-full object-cover pointer-events-none" muted playsInline preload="metadata" />
                      ) : (
                        <img src={project.result_url || project.thumbnail_url!} alt={project.name} className="w-full h-full object-cover pointer-events-none" />
                      )}
                      {project.content_type === 'video' && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="w-10 h-10 rounded-full bg-background/70 flex items-center justify-center">
                            <Video className="w-5 h-5 text-foreground" />
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-muted">
                      <ImageIcon className="w-6 h-6 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                    <p className="text-xs font-medium truncate">{project.name}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      <DragOverlay>
        {draggingProject ? (
          <div className="aspect-square rounded-xl overflow-hidden border-2 border-primary shadow-2xl opacity-90 w-24 h-24 rotate-3">
            {draggingProject.result_url ? (
              draggingProject.content_type === 'video' ? (
                <video src={draggingProject.result_url} className="w-full h-full object-cover" muted />
              ) : (
                <img src={draggingProject.result_url} alt={draggingProject.name} className="w-full h-full object-cover" />
              )
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-muted">
                <Video className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
          </div>
        ) : null}
      </DragOverlay>
    </div>
    </DndContext>
  );
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function DroppableFolder({
  id,
  isActive,
  onClick,
  label,
  isDragging,
}: {
  id: string;
  isActive: boolean;
  onClick: () => void;
  label: string;
  isDragging: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <button
      ref={setNodeRef}
      onClick={onClick}
      className={cn(
        'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2',
        isActive
          ? 'bg-primary text-primary-foreground'
          : 'bg-muted hover:bg-muted/80 text-muted-foreground',
        isDragging && isOver && 'ring-2 ring-primary scale-105 bg-primary/20'
      )}
    >
      <Folder className="w-4 h-4" />
      {label}
    </button>
  );
}

function DraggableProjectCard({
  project,
  index,
  processingProgress,
  onPreview,
  onCancel,
  onDownload,
  onEdit,
  onMoveToFolder,
  onShare,
  onDelete,
  onSchedule,
  shareFormats,
}: {
  project: ProjectType;
  index: number;
  processingProgress: Record<string, number>;
  onPreview: () => void;
  onCancel: () => void;
  onDownload: () => void;
  onEdit: () => void;
  onMoveToFolder: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onShare: (fmt: any) => void;
  onDelete: () => void;
  onSchedule: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  shareFormats: any[];
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: project.id });
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  return (
    <div
      ref={isMobile ? undefined : setNodeRef}
      style={{ opacity: isDragging ? 0.3 : 1 }}
    >
    <motion.div
      key={project.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className={cn(
        "group relative aspect-square rounded-xl overflow-hidden border bg-card",
        project.status === 'processing'
          ? "border-primary/50 cursor-default"
          : "border-border"
      )}
      onClick={onPreview}
    >
      {/* Processing overlay */}
      {project.status === 'processing' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/90">
          <Loader2 className="w-6 h-6 text-primary animate-spin mb-2" />
          <p className="text-xs font-medium mb-1">Generating...</p>
          <div className="w-3/4">
            <Progress value={processingProgress[project.id] || 0} className="h-1.5" />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {processingProgress[project.id] || 0}%
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 text-xs text-muted-foreground hover:text-destructive h-7 px-2"
            onClick={(e) => { e.stopPropagation(); onCancel(); }}
          >
            <XCircle className="w-3 h-3 mr-1" />
            Cancel
          </Button>
        </div>
      )}

      {/* Thumbnail */}
      {(project.thumbnail_url || project.result_url) ? (
        <>
          {project.content_type === 'video' && project.thumbnail_url ? (
            <img src={project.thumbnail_url} alt={project.name} className="w-full h-full object-cover pointer-events-none" />
          ) : project.content_type === 'video' && project.result_url ? (
            <video
              src={project.result_url}
              className="w-full h-full object-cover pointer-events-none"
              muted
              playsInline
              preload="metadata"
            />
          ) : (
            <img
              src={project.result_url || project.thumbnail_url!}
              alt={project.name}
              className="w-full h-full object-cover pointer-events-none"
            />
          )}
          {project.content_type === 'video' && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-10 h-10 rounded-full bg-background/70 flex items-center justify-center">
                <Video className="w-5 h-5 text-foreground" />
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-muted">
          {project.content_type === 'video' ? (
            <Video className="w-6 h-6 text-muted-foreground" />
          ) : (
            <ImageIcon className="w-6 h-6 text-muted-foreground" />
          )}
        </div>
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
        <p className="text-xs font-medium truncate">{project.name}</p>
      </div>

      {/* Drag handle — desktop only, completely absent on mobile */}
      {project.status === 'completed' && !isMobile && (
        <div
          {...listeners}
          {...attributes}
          className="absolute top-1 left-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing touch-none hidden sm:flex items-center justify-center w-6 h-6 rounded bg-background/70"
          onClick={(e) => e.stopPropagation()}
          title="Drag to folder"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="5" r="1"/><circle cx="15" cy="5" r="1"/>
            <circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/>
            <circle cx="9" cy="19" r="1"/><circle cx="15" cy="19" r="1"/>
          </svg>
        </div>
      )}

      {/* Actions menu */}
      <div
        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="h-6 w-6">
              <MoreVertical className="w-3 h-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={onPreview}>
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDownload}>
              <Download className="w-4 h-4 mr-2" />
              Download
            </DropdownMenuItem>
            {project.content_type === 'video' && (
              <DropdownMenuItem onClick={onEdit}>
                <Pencil className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onMoveToFolder}>
              <FolderInput className="w-4 h-4 mr-2" />
              Move to folder
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-48">
                <DropdownMenuLabel className="flex items-center gap-2 text-xs">
                  <Instagram className="w-3 h-3" />
                  Instagram
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onShare(shareFormats[0])} className="cursor-pointer pl-6">
                  <span className="flex-1">Post</span>
                  <span className="text-xs text-muted-foreground">1080×1080</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onShare(shareFormats[1])} className="cursor-pointer pl-6">
                  <span className="flex-1">Story</span>
                  <span className="text-xs text-muted-foreground">1080×1920</span>
                </DropdownMenuItem>
                {project.content_type === 'video' && (
                  <DropdownMenuItem onClick={() => onShare(shareFormats[2])} className="cursor-pointer pl-6">
                    <span className="flex-1">Reel</span>
                    <span className="text-xs text-muted-foreground">1080×1920</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="flex items-center gap-2 text-xs">
                  <Music2 className="w-3 h-3" />
                  TikTok
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onShare(shareFormats[3])} className="cursor-pointer pl-6">
                  <span className="flex-1">Video</span>
                  <span className="text-xs text-muted-foreground">1080×1920</span>
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.div>
    </div>
  );
}