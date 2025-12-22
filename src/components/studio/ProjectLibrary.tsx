import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { 
  Folder, 
  Image as ImageIcon, 
  Video, 
  MoreVertical,
  Trash2,
  Download,
  Share2,
  Calendar
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';

interface FolderType {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

interface ProjectType {
  id: string;
  name: string;
  prompt: string;
  content_type: 'image' | 'video';
  result_url: string | null;
  thumbnail_url: string | null;
  created_at: string;
}

export const ProjectLibrary = () => {
  const [folders, setFolders] = useState<FolderType[]>([]);
  const [projects, setProjects] = useState<ProjectType[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFolders();
    loadProjects();
  }, []);

  useEffect(() => {
    loadProjects(selectedFolderId);
  }, [selectedFolderId]);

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
      let query = supabase
        .from('projects')
        .select('*')
        .eq('status', 'completed')
        .order('created_at', { ascending: false });

      if (folderId) {
        query = query.eq('folder_id', folderId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error loading projects:', error);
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
      toast.success('Projekt został usunięty');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Nie udało się usunąć projektu');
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
      toast.success('Folder został usunięty');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Nie udało się usunąć folderu');
    }
  };

  const downloadProject = async (project: ProjectType) => {
    if (!project.result_url) return;

    try {
      const response = await fetch(project.result_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project.name}.${project.content_type === 'video' ? 'mp4' : 'png'}`;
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

  return (
    <div className="space-y-6">
      {/* Folder navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedFolderId(null)}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2',
            !selectedFolderId
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted hover:bg-muted/80 text-muted-foreground'
          )}
        >
          <Folder className="w-4 h-4" />
          Wszystkie
        </button>
        {folders.map(folder => (
          <div key={folder.id} className="relative group">
            <button
              onClick={() => setSelectedFolderId(folder.id)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2',
                selectedFolderId === folder.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted/80 text-muted-foreground'
              )}
            >
              <Folder className="w-4 h-4" />
              {folder.name}
            </button>
            <button
              onClick={() => deleteFolder(folder.id)}
              className="absolute -top-2 -right-2 p-1 bg-destructive rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-3 h-3 text-destructive-foreground" />
            </button>
          </div>
        ))}
      </div>

      {/* Projects grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="aspect-square bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4 mx-auto">
            <ImageIcon className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">Brak projektów</h3>
          <p className="text-muted-foreground">
            {selectedFolderId
              ? 'Ten folder jest pusty'
              : 'Zacznij tworzyć, aby zobaczyć swoje projekty'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group relative aspect-square rounded-xl overflow-hidden border border-border bg-card"
            >
              {/* Thumbnail */}
              {project.result_url ? (
                project.content_type === 'video' ? (
                  <video
                    src={project.result_url}
                    className="w-full h-full object-cover"
                    muted
                    loop
                    onMouseEnter={e => e.currentTarget.play()}
                    onMouseLeave={e => {
                      e.currentTarget.pause();
                      e.currentTarget.currentTime = 0;
                    }}
                  />
                ) : (
                  <img
                    src={project.result_url}
                    alt={project.name}
                    className="w-full h-full object-cover"
                  />
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-muted">
                  {project.content_type === 'video' ? (
                    <Video className="w-8 h-8 text-muted-foreground" />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-muted-foreground" />
                  )}
                </div>
              )}

              {/* Content type badge */}
              <div className="absolute top-2 left-2">
                <div className="px-2 py-1 rounded-md bg-background/80 backdrop-blur-sm text-xs font-medium flex items-center gap-1">
                  {project.content_type === 'video' ? (
                    <>
                      <Video className="w-3 h-3" />
                      Wideo
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-3 h-3" />
                      Obraz
                    </>
                  )}
                </div>
              </div>

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                <p className="text-sm font-medium truncate mb-1">{project.name}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(project.created_at), 'd MMM yyyy', { locale: pl })}
                </p>
              </div>

              {/* Actions menu */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary" size="icon" className="h-8 w-8">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => downloadProject(project)}>
                      <Download className="w-4 h-4 mr-2" />
                      Pobierz
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Share2 className="w-4 h-4 mr-2" />
                      Udostępnij
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => deleteProject(project.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Usuń
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
