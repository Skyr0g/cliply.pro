import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { 
  VideoFrame, 
  FrameMotionType, 
  FrameTransition,
  FRAME_DURATION_LIMITS 
} from '@/types/videoEditor';
import { 
  Clock, 
  Crop, 
  Move, 
  Type, 
  Scissors,
  ZoomIn,
  ZoomOut,
  ArrowLeft,
  ArrowRight,
  Square,
  AlertTriangle
} from 'lucide-react';

interface FrameEditorProps {
  frame: VideoFrame;
  onUpdateFrame: (frameId: string, updates: Partial<VideoFrame>) => void;
}

export const FrameEditor = ({ frame, onUpdateFrame }: FrameEditorProps) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('timing');

  const handleDurationChange = (value: number[]) => {
    onUpdateFrame(frame.id, { duration: value[0] });
  };

  const handleTextChange = (text: string) => {
    onUpdateFrame(frame.id, { text });
  };

  const handleMotionChange = (type: FrameMotionType) => {
    onUpdateFrame(frame.id, { 
      motion: { ...frame.motion, type } 
    });
  };

  const handleMotionIntensityChange = (value: number[]) => {
    onUpdateFrame(frame.id, { 
      motion: { ...frame.motion, intensity: value[0] } 
    });
  };

  const handleTransitionChange = (transition: FrameTransition) => {
    onUpdateFrame(frame.id, { transition });
  };

  const handleTransitionDurationChange = (value: number[]) => {
    onUpdateFrame(frame.id, { transitionDuration: value[0] });
  };

  const handleCropChange = (key: string, value: number | boolean) => {
    onUpdateFrame(frame.id, {
      crop: { ...frame.crop, [key]: value }
    });
  };

  const handleTrimChange = (key: string, value: number | boolean) => {
    onUpdateFrame(frame.id, {
      trim: { 
        startTime: frame.trim?.startTime || 0,
        endTime: frame.trim?.endTime || frame.duration,
        keepSequential: frame.trim?.keepSequential ?? true,
        [key]: value 
      }
    });
  };

  const motionOptions: { value: FrameMotionType; label: string; icon: React.ReactNode }[] = [
    { value: 'static', label: 'Statyczny', icon: <Square className="w-4 h-4" /> },
    { value: 'zoom-in', label: 'Zoom In', icon: <ZoomIn className="w-4 h-4" /> },
    { value: 'zoom-out', label: 'Zoom Out', icon: <ZoomOut className="w-4 h-4" /> },
    { value: 'pan-left', label: 'Pan Left', icon: <ArrowLeft className="w-4 h-4" /> },
    { value: 'pan-right', label: 'Pan Right', icon: <ArrowRight className="w-4 h-4" /> },
  ];

  // Check caption readability
  const wordsPerSecond = frame.text.split(' ').length / frame.duration;
  const isReadabilityRisk = wordsPerSecond > 3; // More than 3 words per second is risky

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border/50">
        <h2 className="font-semibold text-foreground">Edycja Frame</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Frame #{frame.order + 1}
          {frame.isLocked && ' • 🔒 Zablokowany'}
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="mx-4 mt-4 grid grid-cols-4">
          <TabsTrigger value="timing" className="text-xs">
            <Clock className="w-3 h-3 mr-1" />
            Czas
          </TabsTrigger>
          <TabsTrigger value="crop" className="text-xs">
            <Crop className="w-3 h-3 mr-1" />
            Kadr
          </TabsTrigger>
          <TabsTrigger value="motion" className="text-xs">
            <Move className="w-3 h-3 mr-1" />
            Ruch
          </TabsTrigger>
          <TabsTrigger value="caption" className="text-xs">
            <Type className="w-3 h-3 mr-1" />
            Tekst
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-y-auto p-4">
          {/* Timing Tab */}
          <TabsContent value="timing" className="mt-0 space-y-6">
            {/* Duration */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Czas trwania</Label>
                <span className="text-sm font-mono text-primary">
                  {frame.duration.toFixed(1)}s
                </span>
              </div>
              <Slider
                value={[frame.duration]}
                min={FRAME_DURATION_LIMITS.min}
                max={FRAME_DURATION_LIMITS.max}
                step={0.1}
                onValueChange={handleDurationChange}
                disabled={frame.isLocked}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{FRAME_DURATION_LIMITS.min}s</span>
                <span>{FRAME_DURATION_LIMITS.max}s</span>
              </div>
              
              {isReadabilityRisk && (
                <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    {t('editor.readabilityWarning')}
                  </p>
                </div>
              )}
            </div>

            {/* Transition */}
            <div className="space-y-3">
              <Label>{t('editor.transition')}</Label>
              <Select 
                value={frame.transition} 
                onValueChange={(v) => handleTransitionChange(v as FrameTransition)}
                disabled={frame.isLocked}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cut">{t('editor.cut')}</SelectItem>
                  <SelectItem value="fade">Fade</SelectItem>
                  <SelectItem value="dissolve">Dissolve</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {frame.transition !== 'cut' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>{t('editor.transitionDuration')}</Label>
                  <span className="text-sm font-mono text-muted-foreground">
                    {frame.transitionDuration.toFixed(1)}s
                  </span>
                </div>
                <Slider
                  value={[frame.transitionDuration]}
                  min={0.1}
                  max={1.0}
                  step={0.1}
                  onValueChange={handleTransitionDurationChange}
                  disabled={frame.isLocked}
                />
              </div>
            )}

            {/* Trim (for video) */}
            {frame.mediaType === 'video' && (
              <div className="space-y-3 pt-4 border-t border-border/50">
                <div className="flex items-center gap-2">
                  <Scissors className="w-4 h-4 text-muted-foreground" />
                  <Label>Przycinanie klipu</Label>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Start (s)</Label>
                    <Input
                      type="number"
                      value={frame.trim?.startTime || 0}
                      onChange={(e) => handleTrimChange('startTime', parseFloat(e.target.value) || 0)}
                      step={0.1}
                      min={0}
                      disabled={frame.isLocked}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Koniec (s)</Label>
                    <Input
                      type="number"
                      value={frame.trim?.endTime || frame.duration}
                      onChange={(e) => handleTrimChange('endTime', parseFloat(e.target.value) || frame.duration)}
                      step={0.1}
                      disabled={frame.isLocked}
                      className="h-8 text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Label className="text-sm">{t('editor.keepSequential')}</Label>
                  <Switch
                    checked={frame.trim?.keepSequential ?? true}
                    onCheckedChange={(v) => handleTrimChange('keepSequential', v)}
                    disabled={frame.isLocked}
                  />
                </div>
              </div>
            )}
          </TabsContent>

          {/* Crop Tab */}
          <TabsContent value="crop" className="mt-0 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>{t('editor.autoCenter')}</Label>
                <Switch
                  checked={frame.crop.autoSubject}
                  onCheckedChange={(v) => handleCropChange('autoSubject', v)}
                  disabled={frame.isLocked}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {t('editor.autoCenterDesc')}
              </p>
            </div>

            {!frame.crop.autoSubject && (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Pozycja X</Label>
                    <span className="text-sm font-mono text-muted-foreground">
                      {frame.crop.x}%
                    </span>
                  </div>
                  <Slider
                    value={[frame.crop.x]}
                    min={0}
                    max={100 - frame.crop.width}
                    step={1}
                    onValueChange={(v) => handleCropChange('x', v[0])}
                    disabled={frame.isLocked}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Pozycja Y</Label>
                    <span className="text-sm font-mono text-muted-foreground">
                      {frame.crop.y}%
                    </span>
                  </div>
                  <Slider
                    value={[frame.crop.y]}
                    min={0}
                    max={100 - frame.crop.height}
                    step={1}
                    onValueChange={(v) => handleCropChange('y', v[0])}
                    disabled={frame.isLocked}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>{t('editor.width')}</Label>
                    <span className="text-sm font-mono text-muted-foreground">
                      {frame.crop.width}%
                    </span>
                  </div>
                  <Slider
                    value={[frame.crop.width]}
                    min={20}
                    max={100}
                    step={1}
                    onValueChange={(v) => handleCropChange('width', v[0])}
                    disabled={frame.isLocked}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>{t('editor.height')}</Label>
                    <span className="text-sm font-mono text-muted-foreground">
                      {frame.crop.height}%
                    </span>
                  </div>
                  <Slider
                    value={[frame.crop.height]}
                    min={20}
                    max={100}
                    step={1}
                    onValueChange={(v) => handleCropChange('height', v[0])}
                    disabled={frame.isLocked}
                  />
                </div>
              </>
            )}

            {/* Preset buttons */}
            <div className="space-y-2 pt-4 border-t border-border/50">
              <Label className="text-xs text-muted-foreground">{t('editor.quickSettings')}</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => {
                    handleCropChange('x', 0);
                    handleCropChange('y', 0);
                    handleCropChange('width', 100);
                    handleCropChange('height', 100);
                  }}
                  disabled={frame.isLocked}
                >
                  {t('editor.full')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => {
                    handleCropChange('x', 25);
                    handleCropChange('y', 0);
                    handleCropChange('width', 50);
                    handleCropChange('height', 100);
                  }}
                  disabled={frame.isLocked}
                >
                  {t('editor.center')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => {
                    handleCropChange('x', 10);
                    handleCropChange('y', 10);
                    handleCropChange('width', 80);
                    handleCropChange('height', 80);
                  }}
                  disabled={frame.isLocked}
                >
                  {t('editor.closeUp')}
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Motion Tab */}
          <TabsContent value="motion" className="mt-0 space-y-6">
            <div className="space-y-3">
              <Label>{t('editor.motionType')}</Label>
              <div className="grid grid-cols-2 gap-2">
                {motionOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={frame.motion.type === option.value ? 'default' : 'outline'}
                    size="sm"
                    className={cn(
                      'justify-start',
                      frame.motion.type === option.value && 'bg-primary text-primary-foreground'
                    )}
                    onClick={() => handleMotionChange(option.value)}
                    disabled={frame.isLocked}
                  >
                    {option.icon}
                    <span className="ml-2 text-xs">{option.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            {frame.motion.type !== 'static' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>{t('editor.intensity')}</Label>
                  <span className="text-sm font-mono text-muted-foreground">
                    {frame.motion.intensity}%
                  </span>
                </div>
                <Slider
                  value={[frame.motion.intensity]}
                  min={10}
                  max={100}
                  step={5}
                  onValueChange={handleMotionIntensityChange}
                  disabled={frame.isLocked}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{t('editor.subtle')}</span>
                  <span>{t('editor.intense')}</span>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Caption Tab */}
          <TabsContent value="caption" className="mt-0 space-y-6">
            <div className="space-y-3">
              <Label>{t('editor.captionText')}</Label>
              <Textarea
                value={frame.text}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder={t('editor.enterCaptionText')}
                rows={4}
                disabled={frame.isLocked}
                className="resize-none"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{frame.text.split(' ').filter(w => w).length} {t('editor.words')}</span>
                <span>{frame.text.length} {t('editor.characters')}</span>
              </div>
            </div>

            {/* Caption override options */}
            <div className="space-y-3 pt-4 border-t border-border/50">
              <Label className="text-sm">{t('editor.styleOverride')}</Label>
              
              <div className="space-y-2">
                <Label className="text-xs">{t('editor.position')}</Label>
                <Select 
                  value={frame.captionOverride?.position || 'default'}
                  onValueChange={(v) => {
                    if (v === 'default') {
                      onUpdateFrame(frame.id, { 
                        captionOverride: { ...frame.captionOverride, position: undefined } 
                      });
                    } else {
                      onUpdateFrame(frame.id, { 
                        captionOverride: { ...frame.captionOverride, position: v as 'top' | 'center' | 'bottom' } 
                      });
                    }
                  }}
                  disabled={frame.isLocked}
                >
                  <SelectTrigger className="h-8">
                    <SelectValue placeholder={t('editor.defaultPosition')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">{t('editor.defaultPosition')}</SelectItem>
                    <SelectItem value="top">{t('editor.top')}</SelectItem>
                    <SelectItem value="center">{t('editor.center')}</SelectItem>
                    <SelectItem value="bottom">{t('editor.bottom')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">{t('editor.highlightWords')}</Label>
                <Input
                  value={frame.captionOverride?.highlightWords?.join(', ') || ''}
                  onChange={(e) => {
                    const words = e.target.value.split(',').map(w => w.trim()).filter(w => w);
                    onUpdateFrame(frame.id, { 
                      captionOverride: { ...frame.captionOverride, highlightWords: words.length > 0 ? words : undefined } 
                    });
                  }}
                  placeholder={t('editor.highlightPlaceholder')}
                  disabled={frame.isLocked}
                  className="h-8 text-sm"
                />
              </div>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};
