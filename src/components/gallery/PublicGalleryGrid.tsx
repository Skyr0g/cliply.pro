import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Heart, Bookmark, Flag, Eye, User, Film, Image } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { type PublicProject } from '@/hooks/usePublicGallery';
import { cn } from '@/lib/utils';

interface PublicGalleryGridProps {
  projects: PublicProject[];
  isLoading: boolean;
  onLike: (id: string) => void;
  onSave: (id: string) => void;
  onReport: (id: string, reason: string, desc?: string) => void;
}

export const PublicGalleryGrid = ({ projects, isLoading, onLike, onSave, onReport }: PublicGalleryGridProps) => {
  const [previewProject, setPreviewProject] = useState<PublicProject | null>(null);
  const [reportProject, setReportProject] = useState<PublicProject | null>(null);
  const [reportReason, setReportReason] = useState('inappropriate');
  const [reportDesc, setReportDesc] = useState('');

  const handleReport = () => {
    if (!reportProject) return;
    onReport(reportProject.id, reportReason, reportDesc);
    setReportProject(null);
    setReportDesc('');
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[9/16] rounded-2xl bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <Eye className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="text-lg font-medium">No public projects yet</p>
        <p className="text-sm mt-1">Be the first to share your creation with the community!</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {projects.map((project, i) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-muted border border-border/50 hover:border-primary/50 transition-all cursor-pointer"
            onClick={() => setPreviewProject(project)}
          >
            {/* Watermarked preview */}
            <div className="relative w-full h-full">
              {project.thumbnail_url || project.result_url ? (
                <img
                  src={project.thumbnail_url || project.result_url!}
                  alt={project.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onContextMenu={(e) => e.preventDefault()}
                  draggable={false}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                  {project.content_type === 'video' ? <Film className="h-8 w-8 text-muted-foreground" /> : <Image className="h-8 w-8 text-muted-foreground" />}
                </div>
              )}

              {/* Watermark */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-20">
                <span className="text-foreground font-heading text-2xl font-bold rotate-[-30deg]">cliply.pro</span>
              </div>
            </div>

            {/* Bottom overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-background/90 to-transparent">
              <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                <User className="h-3 w-3" />
                <span className="truncate">{project.author_name || 'Anonymous'}</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1">
                  <Heart className={cn("h-3 w-3", project.is_liked && "fill-destructive text-destructive")} />
                  {project.like_count}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {project.view_count}
                </span>
              </div>
            </div>

            {/* Content type badge */}
            <div className="absolute top-2 left-2">
              <Badge variant="secondary" className="text-xs">
                {project.content_type === 'video' ? 'Video' : 'Image'}
              </Badge>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Preview Dialog */}
      <Dialog open={!!previewProject} onOpenChange={() => setPreviewProject(null)}>
        <DialogContent className="sm:max-w-lg" onContextMenu={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="truncate">{previewProject?.name}</DialogTitle>
            <DialogDescription className="flex items-center gap-1">
              <User className="h-3 w-3" />
              Created by {previewProject?.author_name || 'Anonymous'}
            </DialogDescription>
          </DialogHeader>

          {previewProject && (
            <div className="space-y-4">
              {/* Protected preview */}
              <div
                className="relative rounded-xl overflow-hidden bg-muted select-none"
                onContextMenu={(e) => e.preventDefault()}
              >
                {previewProject.content_type === 'video' && previewProject.result_url ? (
                  <video
                    src={previewProject.result_url}
                    className="w-full max-h-[60vh] object-contain"
                    controls
                    controlsList="nodownload"
                    disablePictureInPicture
                    onContextMenu={(e) => e.preventDefault()}
                  />
                ) : (
                  <img
                    src={previewProject.thumbnail_url || previewProject.result_url || ''}
                    alt={previewProject.name}
                    className="w-full max-h-[60vh] object-contain"
                    draggable={false}
                  />
                )}

                {/* Watermark overlay */}
                <div className="absolute inset-0 pointer-events-none select-none flex items-center justify-center opacity-15">
                  <span className="text-foreground font-heading text-4xl font-bold rotate-[-30deg]">cliply.pro</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <Button
                  variant={previewProject.is_liked ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onLike(previewProject.id)}
                  className="gap-1"
                >
                  <Heart className={cn("h-4 w-4", previewProject.is_liked && "fill-current")} />
                  {previewProject.like_count}
                </Button>

                <Button
                  variant={previewProject.is_saved ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onSave(previewProject.id)}
                  className="gap-1"
                >
                  <Bookmark className={cn("h-4 w-4", previewProject.is_saved && "fill-current")} />
                  Save
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setReportProject(previewProject); setPreviewProject(null); }}
                  className="ml-auto gap-1 text-muted-foreground"
                >
                  <Flag className="h-4 w-4" />
                  Report
                </Button>
              </div>

              <p className="text-sm text-muted-foreground">
                {previewProject.prompt}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Report Dialog */}
      <Dialog open={!!reportProject} onOpenChange={() => setReportProject(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Report Content</DialogTitle>
            <DialogDescription>Help us keep the community safe by reporting inappropriate content.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Select value={reportReason} onValueChange={setReportReason}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="inappropriate">Inappropriate Content</SelectItem>
                <SelectItem value="copyright">Copyright Violation</SelectItem>
                <SelectItem value="spam">Spam</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>

            <Textarea
              placeholder="Additional details (optional)..."
              value={reportDesc}
              onChange={(e) => setReportDesc(e.target.value)}
              rows={3}
            />

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setReportProject(null)}>Cancel</Button>
              <Button variant="destructive" onClick={handleReport}>Submit Report</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
