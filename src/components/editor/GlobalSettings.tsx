import { useTranslation } from 'react-i18next';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CaptionStyle, AudioSettings, Overlay, CaptionAnimation } from '@/types/videoEditor';
import { Type, Music, Settings, Layers } from 'lucide-react';

interface GlobalSettingsProps {
  activeTab: string;
  captionStyle?: CaptionStyle;
  audioSettings?: AudioSettings;
  overlays: Overlay[];
  onUpdateCaptionStyle: (updates: Partial<CaptionStyle>) => void;
  onUpdateAudioSettings: (updates: Partial<AudioSettings>) => void;
  onUpdateOverlay: (overlayId: string, updates: Partial<Overlay>) => void;
}

const FONTS = [
  'Inter',
  'Poppins',
  'Roboto',
  'Montserrat',
  'Open Sans',
  'Lato',
  'Oswald',
  'Playfair Display',
];

const ANIMATIONS: { value: CaptionAnimation; label: string }[] = [
  { value: 'none', label: 'Brak' },
  { value: 'pop', label: 'Pop' },
  { value: 'fade', label: 'Fade' },
  { value: 'typewriter', label: 'Typewriter' },
  { value: 'slide', label: 'Slide' },
];

export const GlobalSettings = ({
  activeTab,
  captionStyle,
  audioSettings,
  overlays,
  onUpdateCaptionStyle,
  onUpdateAudioSettings,
  onUpdateOverlay,
}: GlobalSettingsProps) => {
  const { t } = useTranslation();
  const renderCaptionSettings = () => (
    <div className="space-y-6">
      {/* Font */}
      <div className="space-y-2">
        <Label>{t('editor.font')}</Label>
        <Select
          value={captionStyle?.font || 'Inter'}
          onValueChange={(v) => onUpdateCaptionStyle({ font: v })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FONTS.map((font) => (
              <SelectItem key={font} value={font} style={{ fontFamily: font }}>
                {font}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Font Size */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Size</Label>
          <span className="text-sm font-mono text-muted-foreground">
            {captionStyle?.fontSize || 24}px
          </span>
        </div>
        <Slider
          value={[captionStyle?.fontSize || 24]}
          min={12}
          max={48}
          step={1}
          onValueChange={(v) => onUpdateCaptionStyle({ fontSize: v[0] })}
        />
      </div>

      {/* Position */}
      <div className="space-y-2">
        <Label>{t('editor.position')}</Label>
        <Select
          value={captionStyle?.position || 'bottom'}
          onValueChange={(v) => onUpdateCaptionStyle({ position: v as 'top' | 'center' | 'bottom' })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="top">{t('editor.top')}</SelectItem>
            <SelectItem value="center">{t('editor.center')}</SelectItem>
            <SelectItem value="bottom">{t('editor.bottom')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Colors */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-xs">{t('editor.textColor')}</Label>
          <div className="flex gap-2">
            <Input
              type="color"
              value={captionStyle?.color || '#ffffff'}
              onChange={(e) => onUpdateCaptionStyle({ color: e.target.value })}
              className="w-10 h-8 p-0 border-0"
            />
            <Input
              value={captionStyle?.color || '#ffffff'}
              onChange={(e) => onUpdateCaptionStyle({ color: e.target.value })}
              className="h-8 text-xs font-mono"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-xs">{t('editor.background')}</Label>
          <div className="flex gap-2">
            <Input
              type="color"
              value={captionStyle?.backgroundColor === 'transparent' ? '#000000' : captionStyle?.backgroundColor || '#000000'}
              onChange={(e) => onUpdateCaptionStyle({ backgroundColor: e.target.value })}
              className="w-10 h-8 p-0 border-0"
            />
            <Select
              value={captionStyle?.backgroundColor === 'transparent' ? 'transparent' : 'custom'}
              onValueChange={(v) => onUpdateCaptionStyle({ 
                backgroundColor: v === 'transparent' ? 'transparent' : '#000000' 
              })}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="transparent">{t('editor.none')}</SelectItem>
                <SelectItem value="custom">{t('editor.color')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Animation */}
      <div className="space-y-2">
        <Label>{t('editor.animation')}</Label>
        <Select
          value={captionStyle?.animation || 'pop'}
          onValueChange={(v) => onUpdateCaptionStyle({ animation: v as CaptionAnimation })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ANIMATIONS.map((anim) => (
              <SelectItem key={anim.value} value={anim.value}>
                {anim.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Effects */}
      <div className="space-y-3 pt-4 border-t border-border/50">
        <Label className="text-sm text-muted-foreground">{t('editor.effects')}</Label>
        
        <div className="flex items-center justify-between">
          <Label className="text-sm">{t('editor.textShadow')}</Label>
          <Switch
            checked={captionStyle?.textShadow ?? true}
            onCheckedChange={(v) => onUpdateCaptionStyle({ textShadow: v })}
          />
        </div>
        
        <div className="flex items-center justify-between">
          <Label className="text-sm">{t('editor.outline')}</Label>
          <Switch
            checked={captionStyle?.outline ?? false}
            onCheckedChange={(v) => onUpdateCaptionStyle({ outline: v })}
          />
        </div>
      </div>

      {/* Safe margins */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>{t('editor.safeMargins')}</Label>
          <span className="text-sm font-mono text-muted-foreground">
            {captionStyle?.safeMargins || 20}px
          </span>
        </div>
        <Slider
          value={[captionStyle?.safeMargins || 20]}
          min={0}
          max={60}
          step={5}
          onValueChange={(v) => onUpdateCaptionStyle({ safeMargins: v[0] })}
        />
      </div>
    </div>
  );

  const renderAudioSettings = () => (
    <div className="space-y-6">
      {/* Music Volume */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>{t('editor.musicVolume')}</Label>
          <span className="text-sm font-mono text-muted-foreground">
            {audioSettings?.musicVolume || 30}%
          </span>
        </div>
        <Slider
          value={[audioSettings?.musicVolume || 30]}
          min={0}
          max={100}
          step={5}
          onValueChange={(v) => onUpdateAudioSettings({ musicVolume: v[0] })}
        />
      </div>

      {/* Voice Volume */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>{t('editor.voiceVolume')}</Label>
          <span className="text-sm font-mono text-muted-foreground">
            {audioSettings?.voiceVolume || 100}%
          </span>
        </div>
        <Slider
          value={[audioSettings?.voiceVolume || 100]}
          min={0}
          max={100}
          step={5}
          onValueChange={(v) => onUpdateAudioSettings({ voiceVolume: v[0] })}
        />
      </div>

      {/* Auto Ducking */}
      <div className="flex items-center justify-between pt-4 border-t border-border/50">
        <div>
          <Label>{t('editor.autoDucking')}</Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t('editor.autoDuckingDesc')}
          </p>
        </div>
        <Switch
          checked={audioSettings?.autoDucking ?? true}
          onCheckedChange={(v) => onUpdateAudioSettings({ autoDucking: v })}
        />
      </div>

      {/* Intro offset */}
      <div className="space-y-3 pt-4 border-t border-border/50">
        <div className="flex items-center justify-between">
          <Label>{t('editor.introOffset')}</Label>
          <span className="text-sm font-mono text-muted-foreground">
            {audioSettings?.introOffset || 0}s
          </span>
        </div>
        <Slider
          value={[audioSettings?.introOffset || 0]}
          min={-2}
          max={2}
          step={0.1}
          onValueChange={(v) => onUpdateAudioSettings({ introOffset: v[0] })}
        />
        <p className="text-xs text-muted-foreground">
          {t('editor.introOffsetDesc')}
        </p>
      </div>

      {/* Fade in/out */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Fade In</Label>
            <span className="text-xs font-mono text-muted-foreground">
              {audioSettings?.fadeIn || 0.5}s
            </span>
          </div>
          <Slider
            value={[audioSettings?.fadeIn || 0.5]}
            min={0}
            max={2}
            step={0.1}
            onValueChange={(v) => onUpdateAudioSettings({ fadeIn: v[0] })}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs">Fade Out</Label>
            <span className="text-xs font-mono text-muted-foreground">
              {audioSettings?.fadeOut || 0.5}s
            </span>
          </div>
          <Slider
            value={[audioSettings?.fadeOut || 0.5]}
            min={0}
            max={2}
            step={0.1}
            onValueChange={(v) => onUpdateAudioSettings({ fadeOut: v[0] })}
          />
        </div>
      </div>
    </div>
  );

  const renderOverlaySettings = () => (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
      Overlays allow you to add elements like progress bars, logos, and CTAs to your video.
      </p>
      
      {overlays.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">
          No overlays. This feature is coming soon.
        </div>
      ) : (
        overlays.map((overlay) => (
          <div key={overlay.id} className="p-3 rounded-lg border border-border/50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{overlay.type}</span>
              <Switch
                checked={overlay.enabled}
                onCheckedChange={(v) => onUpdateOverlay(overlay.id, { enabled: v })}
              />
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border/50">
        <h2 className="font-semibold text-foreground flex items-center gap-2">
          {activeTab === 'captions' && <><Type className="w-4 h-4" /> {t('editor.captions')}</>}
          {activeTab === 'audio' && <><Music className="w-4 h-4" /> {t('editor.audio')}</>}
          {activeTab === 'settings' && <><Settings className="w-4 h-4" /> {t('editor.settings')}</>}
        </h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'captions' && renderCaptionSettings()}
        {activeTab === 'audio' && renderAudioSettings()}
        {activeTab === 'settings' && (
          <Tabs defaultValue="overlays" className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="overlays" className="flex-1 text-xs">
                <Layers className="w-3 h-3 mr-1" />
                {t('editor.overlays')}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="overlays" className="mt-4">
              {renderOverlaySettings()}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
};
