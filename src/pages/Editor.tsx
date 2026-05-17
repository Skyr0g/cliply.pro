import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowLeft, Save, Play, Pause, Settings, Layers, Type, Music, Undo, Redo } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { FrameList } from '@/components/editor/FrameList';
import { FrameEditor } from '@/components/editor/FrameEditor';
import { EditorPreview } from '@/components/editor/EditorPreview';
import { GlobalSettings } from '@/components/editor/GlobalSettings';
import { useVideoEditor } from '@/hooks/useVideoEditor';
import { toast } from 'sonner';
import { SEOHead } from '@/components/SEOHead';

type EditorPanel = 'frames' | 'settings' | 'captions' | 'audio' | 'overlays';

const Editor = () => {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('project');
  
  const [activePanel, setActivePanel] = useState<EditorPanel>('frames');
  const [isPlaying, setIsPlaying] = useState(false);
  
  const {
    project,
    activeVersion,
    selectedFrame,
    frames,
    isLoading,
    error,
    loadProject,
    selectFrame,
    updateFrame,
    splitFrame,
    mergeFrames,
    duplicateFrame,
    deleteFrame,
    reorderFrames,
    toggleFrameLock,
    updateCaptionStyle,
    updateAudioSettings,
    updateOverlay,
    undo,
    redo,
    canUndo,
    canRedo,
    saveProject,
  } = useVideoEditor();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (projectId && user) {
      loadProject(projectId);
    }
  }, [projectId, user, loadProject]);

  const handleSave = useCallback(async () => {
    try {
      await saveProject();
      toast.success('Project saved');
    } catch (err) {
      toast.error('Failed to save project');
    }
  }, [saveProject]);

  const togglePlayback = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  const panelButtons: { id: EditorPanel; icon: React.ReactNode; label: string }[] = [
    { id: 'frames', icon: <Layers className="w-4 h-4" />, label: t('editor.frames') },
    { id: 'captions', icon: <Type className="w-4 h-4" />, label: t('editor.captions') },
    { id: 'audio', icon: <Music className="w-4 h-4" />, label: t('editor.audio') },
    { id: 'settings', icon: <Settings className="w-4 h-4" />, label: t('editor.settings') },
  ];

  return (
    <>
      <SEOHead
        title="Video Editor"
        description="Edit AI-generated short videos frame by frame: tweak captions, audio and visual settings before publishing."
        canonical="https://cliply.pro/editor"
        noindex
      />
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md shrink-0">
        <div className="px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/studio')}
              className="text-muted-foreground"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Studio
            </Button>
            
            <div className="h-6 w-px bg-border" />
            
            <Link to="/" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
              <span className="text-lg font-heading font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Editor
              </span>
            </Link>

            {project && (
              <>
                <div className="h-6 w-px bg-border" />
                <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                  {project.name}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Undo/Redo */}
            <Button
              variant="ghost"
              size="icon"
              onClick={undo}
              disabled={!canUndo}
              className="h-8 w-8"
            >
              <Undo className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={redo}
              disabled={!canRedo}
              className="h-8 w-8"
            >
              <Redo className="w-4 h-4" />
            </Button>

            <div className="h-6 w-px bg-border mx-2" />

            {/* Playback */}
            <Button
              variant="outline"
              size="sm"
              onClick={togglePlayback}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 mr-2" />
                  {t('editor.pause')}
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  {t('editor.preview')}
                </>
              )}
            </Button>

            {/* Save */}
            <Button
              size="sm"
              onClick={handleSave}
            >
              <Save className="w-4 h-4 mr-2" />
              {t('editor.save')}
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left sidebar - Panel selector */}
        <div className="w-14 border-r border-border/50 bg-muted/30 flex flex-col items-center py-4 gap-2 shrink-0">
          {panelButtons.map((panel) => (
            <Button
              key={panel.id}
              variant={activePanel === panel.id ? 'secondary' : 'ghost'}
              size="icon"
              className={cn(
                'h-10 w-10',
                activePanel === panel.id && 'bg-primary/10 text-primary'
              )}
              onClick={() => setActivePanel(panel.id)}
              title={panel.label}
            >
              {panel.icon}
            </Button>
          ))}
        </div>

        {/* Left panel - Frames or Settings */}
        <div className="w-80 border-r border-border/50 bg-background overflow-hidden flex flex-col shrink-0">
          <motion.div
            key={activePanel}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 overflow-hidden"
          >
            {activePanel === 'frames' && (
              <FrameList
                frames={frames}
                selectedFrameId={selectedFrame?.id || null}
                onSelectFrame={selectFrame}
                onSplitFrame={splitFrame}
                onMergeFrames={mergeFrames}
                onDuplicateFrame={duplicateFrame}
                onDeleteFrame={deleteFrame}
                onReorderFrames={reorderFrames}
                onToggleLock={toggleFrameLock}
              />
            )}
            {(activePanel === 'settings' || activePanel === 'captions' || activePanel === 'audio') && (
              <GlobalSettings
                activeTab={activePanel}
                captionStyle={activeVersion?.captionStyle}
                audioSettings={activeVersion?.audioSettings}
                overlays={activeVersion?.overlays || []}
                onUpdateCaptionStyle={updateCaptionStyle}
                onUpdateAudioSettings={updateAudioSettings}
                onUpdateOverlay={updateOverlay}
              />
            )}
          </motion.div>
        </div>

        {/* Center - Preview */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <EditorPreview
            project={project}
            activeVersion={activeVersion}
            selectedFrame={selectedFrame}
            isPlaying={isPlaying}
            onTogglePlayback={togglePlayback}
            onSeekToFrame={selectFrame}
          />
        </div>

        {/* Right panel - Frame editor */}
        <div className="w-80 border-l border-border/50 bg-background overflow-hidden shrink-0">
          {selectedFrame ? (
            <FrameEditor
              frame={selectedFrame}
              onUpdateFrame={updateFrame}
            />
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm p-4 text-center">
              {t('editor.selectFrame')}
            </div>
          )}
        </div>
      </div>

      {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="text-sm text-muted-foreground">{t('editor.loadingProject')}</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && !isLoading && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-lg p-6 max-w-md text-center">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={() => navigate('/studio')}>
              {t('editor.backToStudio')}
            </Button>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default Editor;
