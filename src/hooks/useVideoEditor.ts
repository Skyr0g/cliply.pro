import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  VideoProject,
  ProjectVersion,
  VideoFrame,
  CaptionStyle,
  AudioSettings,
  Overlay,
  DEFAULT_CAPTION_STYLE,
  DEFAULT_AUDIO_SETTINGS,
  DEFAULT_CROP,
  DEFAULT_MOTION,
  FRAME_DURATION_LIMITS,
} from '@/types/videoEditor';

interface HistoryEntry {
  frames: VideoFrame[];
  timestamp: number;
}

export const useVideoEditor = () => {
  const [project, setProject] = useState<VideoProject | null>(null);
  const [activeVersion, setActiveVersion] = useState<ProjectVersion | null>(null);
  const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Undo/Redo history
  const historyRef = useRef<HistoryEntry[]>([]);
  const historyIndexRef = useRef(-1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const frames = activeVersion?.frames || [];
  const selectedFrame = frames.find(f => f.id === selectedFrameId) || null;

  // Save state to history
  const saveToHistory = useCallback((newFrames: VideoFrame[]) => {
    // Remove any future states if we're not at the end
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    
    // Add new state
    historyRef.current.push({
      frames: JSON.parse(JSON.stringify(newFrames)),
      timestamp: Date.now(),
    });
    
    // Limit history size
    if (historyRef.current.length > 50) {
      historyRef.current.shift();
    } else {
      historyIndexRef.current++;
    }
    
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
  }, []);

  // Parse script into frames
  const parseScriptToFrames = useCallback((script: string, videoDuration: number): VideoFrame[] => {
    const sentences = script.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const frameDuration = videoDuration / sentences.length;
    
    return sentences.map((text, index) => ({
      id: `frame-${Date.now()}-${index}`,
      order: index,
      text: text.trim(),
      duration: Math.min(Math.max(frameDuration, FRAME_DURATION_LIMITS.min), FRAME_DURATION_LIMITS.max),
      minDuration: FRAME_DURATION_LIMITS.min,
      maxDuration: FRAME_DURATION_LIMITS.max,
      mediaType: 'video' as const,
      crop: { ...DEFAULT_CROP },
      motion: { ...DEFAULT_MOTION },
      transition: 'cut' as const,
      transitionDuration: 0.2,
      isLocked: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  }, []);

  // Load project from database
  const loadProject = useCallback(async (projectId: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();

      if (projectError) throw projectError;
      if (!projectData) throw new Error('Projekt nie został znaleziony');

      // Get metadata
      const metadata = projectData.metadata as Record<string, unknown> || {};
      const script = (metadata.script as string) || '';
      const narrationAudioUrl = (metadata.narrationAudioUrl as string) || undefined;
      
      // Check if we have saved editor data
      const savedVersions = metadata.editorVersions as ProjectVersion[] | undefined;
      
      let versions: ProjectVersion[];
      
      if (savedVersions && savedVersions.length > 0) {
        // Use saved versions
        versions = savedVersions.map(v => ({
          ...v,
          createdAt: new Date(v.createdAt),
          updatedAt: new Date(v.updatedAt),
          frames: v.frames.map(f => ({
            ...f,
            createdAt: new Date(f.createdAt),
            updatedAt: new Date(f.updatedAt),
          })),
        }));
      } else {
        // Create initial version from script
        const initialFrames = script 
          ? parseScriptToFrames(script, 10) // Default 10s video
          : [{
              id: `frame-${Date.now()}`,
              order: 0,
              text: 'Frame 1',
              duration: FRAME_DURATION_LIMITS.default,
              minDuration: FRAME_DURATION_LIMITS.min,
              maxDuration: FRAME_DURATION_LIMITS.max,
              mediaType: 'video' as const,
              crop: { ...DEFAULT_CROP },
              motion: { ...DEFAULT_MOTION },
              transition: 'cut' as const,
              transitionDuration: 0.2,
              isLocked: false,
              createdAt: new Date(),
              updatedAt: new Date(),
            }];

        versions = [{
          id: `version-${Date.now()}`,
          name: 'Wersja bazowa',
          isBase: true,
          frames: initialFrames,
          captionStyle: { ...DEFAULT_CAPTION_STYLE },
          overlays: [],
          audioSettings: { ...DEFAULT_AUDIO_SETTINGS },
          pacingPreset: 'standard',
          createdAt: new Date(),
          updatedAt: new Date(),
        }];
      }

      const editorProject: VideoProject = {
        id: projectData.id,
        name: projectData.name,
        sourceVideoUrl: projectData.result_url || '',
        sourceImageUrl: projectData.source_image_url || undefined,
        narrationAudioUrl,
        script,
        versions,
        activeVersionId: versions[0].id,
        originalPrompt: projectData.prompt,
        createdAt: new Date(projectData.created_at),
        updatedAt: new Date(projectData.updated_at),
      };

      setProject(editorProject);
      setActiveVersion(versions[0]);
      
      // Initialize history
      historyRef.current = [{ frames: versions[0].frames, timestamp: Date.now() }];
      historyIndexRef.current = 0;
      setCanUndo(false);
      setCanRedo(false);
      
      // Select first frame
      if (versions[0].frames.length > 0) {
        setSelectedFrameId(versions[0].frames[0].id);
      }
    } catch (err) {
      console.error('Error loading project:', err);
      setError(err instanceof Error ? err.message : 'Nie udało się załadować projektu');
    } finally {
      setIsLoading(false);
    }
  }, [parseScriptToFrames]);

  // Update frames helper
  const updateFrames = useCallback((newFrames: VideoFrame[]) => {
    if (!activeVersion) return;
    
    const updatedVersion = {
      ...activeVersion,
      frames: newFrames,
      updatedAt: new Date(),
    };
    
    setActiveVersion(updatedVersion);
    saveToHistory(newFrames);
    
    if (project) {
      setProject({
        ...project,
        versions: project.versions.map(v => 
          v.id === activeVersion.id ? updatedVersion : v
        ),
        updatedAt: new Date(),
      });
    }
  }, [activeVersion, project, saveToHistory]);

  // Frame actions
  const selectFrame = useCallback((frameId: string) => {
    setSelectedFrameId(frameId);
  }, []);

  const updateFrame = useCallback((frameId: string, updates: Partial<VideoFrame>) => {
    const newFrames = frames.map(f => 
      f.id === frameId 
        ? { ...f, ...updates, updatedAt: new Date() }
        : f
    );
    updateFrames(newFrames);
  }, [frames, updateFrames]);

  const splitFrame = useCallback((frameId: string) => {
    const frameIndex = frames.findIndex(f => f.id === frameId);
    if (frameIndex === -1) return;
    
    const frame = frames[frameIndex];
    const words = frame.text.split(' ');
    const midPoint = Math.floor(words.length / 2);
    
    if (words.length < 2) return;
    
    const firstHalf: VideoFrame = {
      ...frame,
      id: `frame-${Date.now()}-1`,
      text: words.slice(0, midPoint).join(' '),
      duration: frame.duration / 2,
      updatedAt: new Date(),
    };
    
    const secondHalf: VideoFrame = {
      ...frame,
      id: `frame-${Date.now()}-2`,
      order: frame.order + 1,
      text: words.slice(midPoint).join(' '),
      duration: frame.duration / 2,
      updatedAt: new Date(),
    };
    
    const newFrames = [
      ...frames.slice(0, frameIndex),
      firstHalf,
      secondHalf,
      ...frames.slice(frameIndex + 1).map(f => ({ ...f, order: f.order + 1 })),
    ];
    
    updateFrames(newFrames);
    setSelectedFrameId(firstHalf.id);
  }, [frames, updateFrames]);

  const mergeFrames = useCallback((frameId: string, direction: 'prev' | 'next') => {
    const frameIndex = frames.findIndex(f => f.id === frameId);
    if (frameIndex === -1) return;
    
    const targetIndex = direction === 'prev' ? frameIndex - 1 : frameIndex + 1;
    if (targetIndex < 0 || targetIndex >= frames.length) return;
    
    const frame = frames[frameIndex];
    const targetFrame = frames[targetIndex];
    
    if (frame.isLocked || targetFrame.isLocked) return;
    
    const mergedFrame: VideoFrame = {
      ...frame,
      text: direction === 'prev' 
        ? `${targetFrame.text} ${frame.text}`
        : `${frame.text} ${targetFrame.text}`,
      duration: Math.min(frame.duration + targetFrame.duration, FRAME_DURATION_LIMITS.max),
      order: Math.min(frame.order, targetFrame.order),
      updatedAt: new Date(),
    };
    
    const removeIndex = direction === 'prev' ? targetIndex : frameIndex + 1;
    const keepIndex = direction === 'prev' ? frameIndex : targetIndex;
    
    let newFrames = frames.filter((_, i) => i !== removeIndex);
    newFrames = newFrames.map((f, i) => 
      i === (direction === 'prev' ? keepIndex - 1 : keepIndex)
        ? mergedFrame
        : { ...f, order: i }
    );
    
    updateFrames(newFrames);
    setSelectedFrameId(mergedFrame.id);
  }, [frames, updateFrames]);

  const duplicateFrame = useCallback((frameId: string) => {
    const frameIndex = frames.findIndex(f => f.id === frameId);
    if (frameIndex === -1) return;
    
    const frame = frames[frameIndex];
    const duplicated: VideoFrame = {
      ...frame,
      id: `frame-${Date.now()}`,
      order: frame.order + 1,
      isLocked: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    const newFrames = [
      ...frames.slice(0, frameIndex + 1),
      duplicated,
      ...frames.slice(frameIndex + 1).map(f => ({ ...f, order: f.order + 1 })),
    ];
    
    updateFrames(newFrames);
    setSelectedFrameId(duplicated.id);
  }, [frames, updateFrames]);

  const deleteFrame = useCallback((frameId: string) => {
    if (frames.length <= 1) return;
    
    const frameIndex = frames.findIndex(f => f.id === frameId);
    if (frameIndex === -1) return;
    
    const frame = frames[frameIndex];
    if (frame.isLocked) return;
    
    const newFrames = frames
      .filter(f => f.id !== frameId)
      .map((f, i) => ({ ...f, order: i }));
    
    updateFrames(newFrames);
    
    // Select adjacent frame
    if (selectedFrameId === frameId) {
      const newSelectedIndex = Math.min(frameIndex, newFrames.length - 1);
      setSelectedFrameId(newFrames[newSelectedIndex]?.id || null);
    }
  }, [frames, selectedFrameId, updateFrames]);

  const reorderFrames = useCallback((frameId: string, newOrder: number) => {
    const frame = frames.find(f => f.id === frameId);
    if (!frame || frame.isLocked) return;
    
    const oldOrder = frame.order;
    if (oldOrder === newOrder) return;
    
    const newFrames = frames.map(f => {
      if (f.id === frameId) {
        return { ...f, order: newOrder, updatedAt: new Date() };
      }
      if (oldOrder < newOrder) {
        if (f.order > oldOrder && f.order <= newOrder) {
          return { ...f, order: f.order - 1 };
        }
      } else {
        if (f.order >= newOrder && f.order < oldOrder) {
          return { ...f, order: f.order + 1 };
        }
      }
      return f;
    }).sort((a, b) => a.order - b.order);
    
    updateFrames(newFrames);
  }, [frames, updateFrames]);

  const toggleFrameLock = useCallback((frameId: string) => {
    updateFrame(frameId, { isLocked: !frames.find(f => f.id === frameId)?.isLocked });
  }, [frames, updateFrame]);

  // Global settings
  const updateCaptionStyle = useCallback((updates: Partial<CaptionStyle>) => {
    if (!activeVersion) return;
    
    const updatedVersion = {
      ...activeVersion,
      captionStyle: { ...activeVersion.captionStyle, ...updates },
      updatedAt: new Date(),
    };
    
    setActiveVersion(updatedVersion);
    
    if (project) {
      setProject({
        ...project,
        versions: project.versions.map(v => 
          v.id === activeVersion.id ? updatedVersion : v
        ),
      });
    }
  }, [activeVersion, project]);

  const updateAudioSettings = useCallback((updates: Partial<AudioSettings>) => {
    if (!activeVersion) return;
    
    const updatedVersion = {
      ...activeVersion,
      audioSettings: { ...activeVersion.audioSettings, ...updates },
      updatedAt: new Date(),
    };
    
    setActiveVersion(updatedVersion);
    
    if (project) {
      setProject({
        ...project,
        versions: project.versions.map(v => 
          v.id === activeVersion.id ? updatedVersion : v
        ),
      });
    }
  }, [activeVersion, project]);

  const updateOverlay = useCallback((overlayId: string, updates: Partial<Overlay>) => {
    if (!activeVersion) return;
    
    const updatedVersion = {
      ...activeVersion,
      overlays: activeVersion.overlays.map(o => 
        o.id === overlayId ? { ...o, ...updates } : o
      ),
      updatedAt: new Date(),
    };
    
    setActiveVersion(updatedVersion);
    
    if (project) {
      setProject({
        ...project,
        versions: project.versions.map(v => 
          v.id === activeVersion.id ? updatedVersion : v
        ),
      });
    }
  }, [activeVersion, project]);

  // Undo/Redo
  const undo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    
    historyIndexRef.current--;
    const entry = historyRef.current[historyIndexRef.current];
    
    if (activeVersion && entry) {
      const updatedVersion = {
        ...activeVersion,
        frames: entry.frames,
      };
      setActiveVersion(updatedVersion);
      
      if (project) {
        setProject({
          ...project,
          versions: project.versions.map(v => 
            v.id === activeVersion.id ? updatedVersion : v
          ),
        });
      }
    }
    
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(true);
  }, [activeVersion, project]);

  const redo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    
    historyIndexRef.current++;
    const entry = historyRef.current[historyIndexRef.current];
    
    if (activeVersion && entry) {
      const updatedVersion = {
        ...activeVersion,
        frames: entry.frames,
      };
      setActiveVersion(updatedVersion);
      
      if (project) {
        setProject({
          ...project,
          versions: project.versions.map(v => 
            v.id === activeVersion.id ? updatedVersion : v
          ),
        });
      }
    }
    
    setCanUndo(true);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, [activeVersion, project]);

  // Save project
  const saveProject = useCallback(async () => {
    if (!project) return;
    
    // First, fetch current metadata to preserve existing fields (audioUrl, taskId, provider, etc.)
    const { data: currentProject, error: fetchError } = await supabase
      .from('projects')
      .select('metadata')
      .eq('id', project.id)
      .single();
    
    if (fetchError) throw fetchError;
    
    const existingMetadata = (currentProject?.metadata as Record<string, unknown>) || {};
    
    // Convert versions to JSON-safe format
    const versionsJson = project.versions.map(v => ({
      ...v,
      createdAt: v.createdAt.toISOString(),
      updatedAt: v.updatedAt.toISOString(),
      frames: v.frames.map(f => ({
        ...f,
        createdAt: f.createdAt.toISOString(),
        updatedAt: f.updatedAt.toISOString(),
      })),
    }));
    
    // Merge editor data with existing metadata to preserve audioUrl, taskId, provider, etc.
    const { error: updateError } = await supabase
      .from('projects')
      .update({
        metadata: {
          ...existingMetadata,
          script: project.script || '',
          narrationAudioUrl: project.narrationAudioUrl || '',
          editorVersions: JSON.parse(JSON.stringify(versionsJson)),
        },
        updated_at: new Date().toISOString(),
      })
      .eq('id', project.id);

    if (updateError) throw updateError;
  }, [project]);

  return {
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
  };
};
