// Video Editor Types - Frame-based editing system

export type FrameMotionType = 'static' | 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right';
export type FrameTransition = 'cut' | 'fade' | 'dissolve';
export type CaptionAnimation = 'none' | 'pop' | 'fade' | 'typewriter' | 'slide';
export type OverlayType = 'progress-bar' | 'logo' | 'cta-button' | 'hook-banner' | 'emoji';
export type PacingPreset = 'fast' | 'standard' | 'cinematic';

export interface CropSettings {
  x: number; // 0-100 percent
  y: number;
  width: number;
  height: number;
  autoSubject: boolean;
}

export interface MotionSettings {
  type: FrameMotionType;
  intensity: number; // 0-100
}

export interface TrimSettings {
  startTime: number; // seconds
  endTime: number;
  keepSequential: boolean;
}

export interface FrameCaptionOverride {
  text?: string;
  position?: 'top' | 'center' | 'bottom';
  fontSize?: number;
  highlightWords?: string[];
}

export interface VideoFrame {
  id: string;
  order: number;
  text: string; // Caption/script text for this frame
  duration: number; // seconds (0.6 - 3.0 typical)
  minDuration: number;
  maxDuration: number;
  
  // Media settings
  mediaUrl?: string;
  mediaType: 'video' | 'image';
  crop: CropSettings;
  motion: MotionSettings;
  trim?: TrimSettings;
  
  // Transition
  transition: FrameTransition;
  transitionDuration: number; // seconds
  
  // Caption override
  captionOverride?: FrameCaptionOverride;
  
  // Lock state
  isLocked: boolean;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

export interface CaptionStyle {
  font: string;
  fontSize: number;
  position: 'top' | 'center' | 'bottom';
  color: string;
  backgroundColor: string;
  animation: CaptionAnimation;
  safeMargins: number; // pixels
  textShadow: boolean;
  outline: boolean;
}

export interface Overlay {
  id: string;
  type: OverlayType;
  enabled: boolean;
  position: { x: number; y: number };
  size: number; // percent
  opacity: number; // 0-100
  startFrame?: number;
  endFrame?: number;
  content?: string; // For CTA text, emoji, etc.
  imageUrl?: string; // For logo
}

export interface AudioSettings {
  musicUrl?: string;
  musicVolume: number; // 0-100
  voiceVolume: number; // 0-100
  autoDucking: boolean;
  introOffset: number; // seconds
  fadeIn: number; // seconds
  fadeOut: number; // seconds
}

export interface ProjectVersion {
  id: string;
  name: string;
  isBase: boolean;
  frames: VideoFrame[];
  captionStyle: CaptionStyle;
  overlays: Overlay[];
  audioSettings: AudioSettings;
  pacingPreset: PacingPreset;
  createdAt: Date;
  updatedAt: Date;
}

export interface VideoProject {
  id: string;
  name: string;
  description?: string;
  sourceVideoUrl: string;
  sourceImageUrl?: string;
  narrationAudioUrl?: string;
  script?: string;
  
  versions: ProjectVersion[];
  activeVersionId: string;
  
  // Metadata from generation
  originalPrompt?: string;
  provider?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

// Variation types
export type VariationType = 'hook' | 'captions' | 'cta' | 'pacing';

export interface VariationConfig {
  type: VariationType;
  count: number;
  keepFrameCount: boolean;
  respectLockedFrames: boolean;
  keepMediaCrops: boolean;
  tone: 'cinematic' | 'direct' | 'playful' | 'emotional';
  aggressiveness: 'low' | 'medium' | 'high';
}

// Editor state
export interface EditorState {
  project: VideoProject | null;
  activeVersion: ProjectVersion | null;
  selectedFrameId: string | null;
  isPlaying: boolean;
  currentTime: number;
  zoom: number; // Timeline zoom level
  showOverlays: boolean;
  showCaptions: boolean;
  previewMode: 'edit' | 'preview';
}

// Frame actions
export type FrameAction = 
  | { type: 'SPLIT'; frameId: string; splitPosition: number }
  | { type: 'MERGE'; frameId: string; direction: 'prev' | 'next' }
  | { type: 'DUPLICATE'; frameId: string }
  | { type: 'DELETE'; frameId: string }
  | { type: 'MOVE'; frameId: string; newOrder: number }
  | { type: 'LOCK'; frameId: string }
  | { type: 'UNLOCK'; frameId: string }
  | { type: 'UPDATE'; frameId: string; updates: Partial<VideoFrame> };

// Default values
export const DEFAULT_CROP: CropSettings = {
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  autoSubject: false,
};

export const DEFAULT_MOTION: MotionSettings = {
  type: 'static',
  intensity: 50,
};

export const DEFAULT_CAPTION_STYLE: CaptionStyle = {
  font: 'Inter',
  fontSize: 24,
  position: 'bottom',
  color: '#ffffff',
  backgroundColor: 'transparent',
  animation: 'pop',
  safeMargins: 20,
  textShadow: true,
  outline: false,
};

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  musicVolume: 30,
  voiceVolume: 100,
  autoDucking: true,
  introOffset: 0,
  fadeIn: 0.5,
  fadeOut: 0.5,
};

export const FRAME_DURATION_LIMITS = {
  min: 0.5,
  max: 5.0,
  default: 1.5,
};
