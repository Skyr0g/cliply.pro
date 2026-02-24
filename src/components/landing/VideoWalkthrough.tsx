import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipForward,
  SkipBack,
  Sparkles,
  Wand2,
  Mic,
  Type,
  Share2,
  BarChart3,
  Loader2,
} from 'lucide-react';

import step1Prompt from '@/assets/demo/step-1-prompt.jpg';
import step2Generate from '@/assets/demo/step-2-generate.jpg';
import step3Voice from '@/assets/demo/step-3-voice.jpg';
import step4Captions from '@/assets/demo/step-4-captions.jpg';
import step5Schedule from '@/assets/demo/step-5-schedule.jpg';
import step6Analytics from '@/assets/demo/step-6-analytics.jpg';

interface DemoStep {
  id: number;
  title: string;
  description: string;
  narration: string;
  icon: React.ReactNode;
  duration: number;
  color: string;
  screenshot: string;
}

const demoSteps: DemoStep[] = [
  {
    id: 1,
    title: 'Describe Your Video',
    description: 'Enter a prompt describing your video content',
    narration: "Start by describing the video you want to create. Simply type a prompt, choose a style, and let the AI handle the rest. It's as easy as writing a sentence.",
    icon: <Sparkles className="h-8 w-8" />,
    duration: 6,
    color: 'from-primary to-primary/50',
    screenshot: step1Prompt,
  },
  {
    id: 2,
    title: 'AI Generates Video',
    description: 'Advanced AI creates stunning visuals',
    narration: 'Our advanced AI engine generates stunning visuals in seconds. Choose from multiple video providers and styles to get exactly the look you want.',
    icon: <Wand2 className="h-8 w-8" />,
    duration: 6,
    color: 'from-accent to-accent/50',
    screenshot: step2Generate,
  },
  {
    id: 3,
    title: 'Add Voice Narration',
    description: 'Choose from 50+ realistic AI voices',
    narration: 'Add professional voice narration with over fifty realistic AI voices. Pick the perfect tone, language, and style for your content.',
    icon: <Mic className="h-8 w-8" />,
    duration: 6,
    color: 'from-secondary to-secondary/50',
    screenshot: step3Voice,
  },
  {
    id: 4,
    title: 'Generate Captions',
    description: 'Automatic captions with multiple styles',
    narration: 'Automatically generate captions with multiple styles. Captions boost engagement and make your content accessible to everyone.',
    icon: <Type className="h-8 w-8" />,
    duration: 6,
    color: 'from-primary to-accent',
    screenshot: step4Captions,
  },
  {
    id: 5,
    title: 'Schedule & Publish',
    description: 'Post to all your social platforms',
    narration: 'Schedule and publish your videos across all major social platforms. Connect your accounts and let Cliply handle the posting for you.',
    icon: <Share2 className="h-8 w-8" />,
    duration: 6,
    color: 'from-accent to-secondary',
    screenshot: step5Schedule,
  },
  {
    id: 6,
    title: 'Track Performance',
    description: 'Monitor engagement and growth',
    narration: 'Track your video performance with detailed analytics. Monitor views, engagement, and follower growth all in one dashboard.',
    icon: <BarChart3 className="h-8 w-8" />,
    duration: 6,
    color: 'from-secondary to-primary',
    screenshot: step6Analytics,
  },
];

const TOTAL_DURATION = demoSteps.reduce((acc, step) => acc + step.duration, 0);

export function VideoWalkthrough() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCache = useRef<Map<number, string>>(new Map());
  const lastPlayedStep = useRef<number>(-1);

  // Calculate current step based on time
  useEffect(() => {
    let elapsed = 0;
    for (let i = 0; i < demoSteps.length; i++) {
      if (currentTime >= elapsed && currentTime < elapsed + demoSteps[i].duration) {
        if (currentStep !== i) setCurrentStep(i);
        break;
      }
      elapsed += demoSteps[i].duration;
    }
  }, [currentTime, currentStep]);

  // Play narration when step changes
  const playNarration = useCallback(async (stepIndex: number) => {
    if (isMuted || lastPlayedStep.current === stepIndex) return;
    lastPlayedStep.current = stepIndex;

    // Stop current audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    const step = demoSteps[stepIndex];

    // Check cache
    let audioUrl = audioCache.current.get(stepIndex);

    if (!audioUrl) {
      try {
        setIsLoadingAudio(true);
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({
              text: step.narration,
              voiceId: 'JBFqnCBsd6RMkjVDRZzb', // George - professional male voice
              modelId: 'eleven_multilingual_v2',
            }),
          }
        );

        if (!response.ok) {
          console.error('TTS failed:', response.status);
          return;
        }

        const blob = await response.blob();
        audioUrl = URL.createObjectURL(blob);
        audioCache.current.set(stepIndex, audioUrl);
      } catch (err) {
        console.error('Narration error:', err);
        return;
      } finally {
        setIsLoadingAudio(false);
      }
    }

    const audio = new Audio(audioUrl);
    audio.volume = 0.9;
    audioRef.current = audio;
    audio.play().catch(() => {});
  }, [isMuted]);

  useEffect(() => {
    if (isPlaying && !isMuted) {
      playNarration(currentStep);
    }
  }, [currentStep, isPlaying, isMuted, playNarration]);

  // Playback logic
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= TOTAL_DURATION) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.1;
        });
      }, 100);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying]);

  // Stop audio when paused
  useEffect(() => {
    if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  const togglePlay = () => {
    if (!isPlaying) {
      lastPlayedStep.current = -1; // Reset so narration plays on resume
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    if (newMuted && audioRef.current) {
      audioRef.current.pause();
    } else if (!newMuted && isPlaying) {
      lastPlayedStep.current = -1;
      playNarration(currentStep);
    }
  };

  const skipToStep = (stepIndex: number) => {
    let time = 0;
    for (let i = 0; i < stepIndex; i++) time += demoSteps[i].duration;
    setCurrentTime(time);
    setCurrentStep(stepIndex);
    lastPlayedStep.current = -1;
    if (isPlaying && !isMuted) playNarration(stepIndex);
  };

  const skipForward = () => {
    if (currentStep < demoSteps.length - 1) skipToStep(currentStep + 1);
  };
  const skipBack = () => {
    if (currentStep > 0) skipToStep(currentStep - 1);
  };

  const progress = (currentTime / TOTAL_DURATION) * 100;
  const step = demoSteps[currentStep];

  let stepStartTime = 0;
  for (let i = 0; i < currentStep; i++) stepStartTime += demoSteps[i].duration;
  const stepProgress = ((currentTime - stepStartTime) / step.duration) * 100;

  return (
    <div className="relative rounded-xl overflow-hidden bg-muted/30 border border-border/50">
      {/* Video Canvas */}
      <div className="aspect-video relative overflow-hidden bg-background">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <img src={step.screenshot} alt={step.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {isPlaying && (
          <div className="absolute inset-0 pointer-events-none">
            <motion.div
              className="absolute w-2 h-2 rounded-full bg-primary/60"
              animate={{ x: [0, 100, 50, 150, 0], y: [0, 50, 100, 30, 0], opacity: [0.3, 0.6, 0.3, 0.6, 0.3] }}
              transition={{ duration: 8, repeat: Infinity }}
              style={{ left: '20%', top: '30%' }}
            />
          </div>
        )}

        {/* Bottom Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="flex items-end gap-4"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className={`flex-shrink-0 flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${step.color} shadow-lg`}
              >
                <div className="text-primary-foreground">{step.icon}</div>
              </motion.div>
              <div className="flex-1 min-w-0">
                <motion.h3
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-xl font-heading font-bold text-foreground"
                >
                  {step.title}
                </motion.h3>
                <motion.p
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-sm text-muted-foreground"
                >
                  {step.description}
                </motion.p>
              </div>
              <div className="flex-shrink-0 hidden sm:flex items-center gap-2">
                {isLoadingAudio && <Loader2 className="h-3 w-3 animate-spin text-primary" />}
                <span className="text-xs font-medium text-muted-foreground">
                  Step {currentStep + 1}/{demoSteps.length}
                </span>
                <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full bg-gradient-to-r ${step.color}`}
                    style={{ width: `${stepProgress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
          <motion.div
            animate={{ opacity: isPlaying ? 1 : 0.7 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/80 backdrop-blur-sm border border-border/50"
          >
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-medium">Live Demo</span>
          </motion.div>
          <div className="flex items-center gap-2">
            {!isMuted && isPlaying && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30"
              >
                <Volume2 className="h-3 w-3 text-primary" />
                <span className="text-xs font-medium text-primary">Narrating</span>
              </motion.div>
            )}
            <motion.div
              animate={{ opacity: isPlaying ? 1 : 0.7 }}
              className="px-3 py-1.5 rounded-full bg-background/80 backdrop-blur-sm border border-border/50"
            >
              <span className="text-xs font-medium">cliply.pro</span>
            </motion.div>
          </div>
        </div>

        {/* Play Overlay */}
        {!isPlaying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-sm cursor-pointer"
            onClick={togglePlay}
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="w-20 h-20 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30"
            >
              <Play className="h-8 w-8 text-primary-foreground ml-1" />
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Controls */}
      <div className="px-4 py-3 bg-muted/50 border-t border-border/50">
        <div className="relative mb-3">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-accent"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="absolute inset-0 flex">
            {demoSteps.map((_, index) => {
              let pos = 0;
              for (let i = 0; i < index; i++) pos += (demoSteps[i].duration / TOTAL_DURATION) * 100;
              return (
                <button
                  key={index}
                  onClick={() => skipToStep(index)}
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-background border-2 border-muted-foreground/30 hover:border-primary transition-colors"
                  style={{ left: `${pos}%` }}
                  title={demoSteps[index].title}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={skipBack} disabled={currentStep === 0} className="h-8 w-8">
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={togglePlay} className="h-10 w-10">
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={skipForward} disabled={currentStep === demoSteps.length - 1} className="h-8 w-8">
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground font-medium">
              {Math.floor(currentTime)}s / {TOTAL_DURATION}s
            </span>
            <Button variant="ghost" size="icon" onClick={toggleMute} className="h-8 w-8">
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Step Dots */}
      <div className="px-4 pb-3 flex items-center justify-center gap-2">
        {demoSteps.map((s, index) => (
          <button
            key={s.id}
            onClick={() => skipToStep(index)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs transition-all ${
              index === currentStep
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted/50 text-muted-foreground hover:bg-muted'
            }`}
          >
            <span className="hidden sm:inline">{s.title}</span>
            <span className="sm:hidden">{index + 1}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
