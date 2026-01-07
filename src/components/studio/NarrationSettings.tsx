import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VoiceSelector } from './VoiceSelector';
import { CaptionSettings, CaptionConfig } from './CaptionSettings';
import { ChevronDown, ChevronUp } from 'lucide-react';

export interface NarrationConfig {
  voiceId: string | null;
  captionConfig: CaptionConfig;
}

interface NarrationSettingsProps {
  config: NarrationConfig;
  onChange: (config: NarrationConfig) => void;
}

export const NarrationSettings = ({ config, onChange }: NarrationSettingsProps) => {
  const [expandedSections, setExpandedSections] = useState({
    voice: true,
    captions: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const SectionHeader = ({ 
    title, 
    section, 
    icon 
  }: { 
    title: string; 
    section: keyof typeof expandedSections;
    icon: React.ReactNode;
  }) => (
    <button
      onClick={() => toggleSection(section)}
      className="w-full flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
    >
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-medium text-sm">{title}</span>
      </div>
      {expandedSections[section] ? (
        <ChevronUp className="w-4 h-4 text-muted-foreground" />
      ) : (
        <ChevronDown className="w-4 h-4 text-muted-foreground" />
      )}
    </button>
  );

  return (
    <div className="space-y-3">
      {/* Voice Section */}
      <div className="rounded-2xl border border-border bg-card/50 overflow-hidden">
        <SectionHeader 
          title="AI Narrator Voice" 
          section="voice"
          icon={<span className="text-accent">🎙️</span>}
        />
        <AnimatePresence initial={false}>
          {expandedSections.voice && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-4 pt-0"
            >
              <VoiceSelector 
                selectedVoiceId={config.voiceId} 
                onSelect={(voiceId) => onChange({ ...config, voiceId })} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Captions Section */}
      <div className="rounded-2xl border border-border bg-card/50 overflow-hidden">
        <SectionHeader 
          title="Captions Style" 
          section="captions"
          icon={<span className="text-secondary">💬</span>}
        />
        <AnimatePresence initial={false}>
          {expandedSections.captions && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-4 pt-0"
            >
              <CaptionSettings 
                config={config.captionConfig} 
                onChange={(captionConfig) => onChange({ ...config, captionConfig })} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
