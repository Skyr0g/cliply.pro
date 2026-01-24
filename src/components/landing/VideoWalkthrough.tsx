import { useState, useRef, useEffect } from 'react';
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
} from 'lucide-react';

// Import demo screenshots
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
  icon: React.ReactNode;
  duration: number; // seconds
  color: string;
  screenshot: string;
}

const demoSteps: DemoStep[] = [
  {
    id: 1,
    title: 'Describe Your Video',
    description: 'Enter a prompt describing your video content',
    icon: <Sparkles className="h-8 w-8" />,
    duration: 4,
    color: 'from-primary to-primary/50',
    screenshot: step1Prompt,
  },
  {
    id: 2,
    title: 'AI Generates Video',
    description: 'Advanced AI creates stunning visuals',
    icon: <Wand2 className="h-8 w-8" />,
    duration: 5,
    color: 'from-accent to-accent/50',
    screenshot: step2Generate,
  },
  {
    id: 3,
    title: 'Add Voice Narration',
    description: 'Choose from 50+ realistic AI voices',
    icon: <Mic className="h-8 w-8" />,
    duration: 4,
    color: 'from-secondary to-secondary/50',
    screenshot: step3Voice,
  },
  {
    id: 4,
    title: 'Generate Captions',
    description: 'Automatic captions with multiple styles',
    icon: <Type className="h-8 w-8" />,
    duration: 4,
    color: 'from-primary to-accent',
    screenshot: step4Captions,
  },
  {
    id: 5,
    title: 'Schedule & Publish',
    description: 'Post to all your social platforms',
    icon: <Share2 className="h-8 w-8" />,
    duration: 4,
    color: 'from-accent to-secondary',
    screenshot: step5Schedule,
  },
  {
    id: 6,
    title: 'Track Performance',
    description: 'Monitor engagement and growth',
    icon: <BarChart3 className="h-8 w-8" />,
    duration: 4,
    color: 'from-secondary to-primary',
    screenshot: step6Analytics,
  },
];

const TOTAL_DURATION = demoSteps.reduce((acc, step) => acc + step.duration, 0);

export function VideoWalkthrough() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate current step based on time
  useEffect(() => {
    let elapsed = 0;
    for (let i = 0; i < demoSteps.length; i++) {
      if (currentTime >= elapsed && currentTime < elapsed + demoSteps[i].duration) {
        setCurrentStep(i);
        break;
      }
      elapsed += demoSteps[i].duration;
    }
  }, [currentTime]);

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
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => setIsMuted(!isMuted);
  
  const skipToStep = (stepIndex: number) => {
    let time = 0;
    for (let i = 0; i < stepIndex; i++) {
      time += demoSteps[i].duration;
    }
    setCurrentTime(time);
    setCurrentStep(stepIndex);
  };

  const skipForward = () => {
    if (currentStep < demoSteps.length - 1) {
      skipToStep(currentStep + 1);
    }
  };

  const skipBack = () => {
    if (currentStep > 0) {
      skipToStep(currentStep - 1);
    }
  };

  const progress = (currentTime / TOTAL_DURATION) * 100;
  const step = demoSteps[currentStep];

  // Calculate step progress
  let stepStartTime = 0;
  for (let i = 0; i < currentStep; i++) {
    stepStartTime += demoSteps[i].duration;
  }
  const stepProgress = ((currentTime - stepStartTime) / step.duration) * 100;

  return (
    <div className="relative rounded-xl overflow-hidden bg-muted/30 border border-border/50">
      {/* Video Canvas Area */}
      <div className="aspect-video relative overflow-hidden bg-background">
        {/* Screenshot Background */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <img
              src={step.screenshot}
              alt={step.title}
              className="w-full h-full object-cover"
            />
            {/* Gradient overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Floating particles overlay */}
        {isPlaying && (
          <div className="absolute inset-0 pointer-events-none">
            <motion.div
              className="absolute w-2 h-2 rounded-full bg-primary/60"
              animate={{
                x: [0, 100, 50, 150, 0],
                y: [0, 50, 100, 30, 0],
                opacity: [0.3, 0.6, 0.3, 0.6, 0.3],
              }}
              transition={{ duration: 8, repeat: Infinity }}
              style={{ left: '20%', top: '30%' }}
            />
            <motion.div
              className="absolute w-3 h-3 rounded-full bg-accent/60"
              animate={{
                x: [0, -80, 20, -60, 0],
                y: [0, 80, 40, 90, 0],
                opacity: [0.2, 0.5, 0.2, 0.5, 0.2],
              }}
              transition={{ duration: 10, repeat: Infinity }}
              style={{ right: '25%', top: '40%' }}
            />
          </div>
        )}

        {/* Bottom Content Overlay */}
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
              {/* Step Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className={`flex-shrink-0 flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${step.color} shadow-lg`}
              >
                <div className="text-primary-foreground">{step.icon}</div>
              </motion.div>

              {/* Text Content */}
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

              {/* Step Progress */}
              <div className="flex-shrink-0 hidden sm:flex items-center gap-2">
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

        {/* Top UI Badges */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
          <motion.div
            animate={{ opacity: isPlaying ? 1 : 0.7 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/80 backdrop-blur-sm border border-border/50"
          >
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-medium">Live Demo</span>
          </motion.div>
          <motion.div
            animate={{ opacity: isPlaying ? 1 : 0.7 }}
            className="px-3 py-1.5 rounded-full bg-background/80 backdrop-blur-sm border border-border/50"
          >
            <span className="text-xs font-medium">cliply.pro</span>
          </motion.div>
        </div>

        {/* Play Overlay (when paused) */}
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

      {/* Controls Bar */}
      <div className="px-4 py-3 bg-muted/50 border-t border-border/50">
        {/* Progress Bar */}
        <div className="relative mb-3">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-accent"
              style={{ width: `${progress}%` }}
            />
          </div>
          {/* Step Markers */}
          <div className="absolute inset-0 flex">
            {demoSteps.map((_, index) => {
              let markerPosition = 0;
              for (let i = 0; i < index; i++) {
                markerPosition += (demoSteps[i].duration / TOTAL_DURATION) * 100;
              }
              return (
                <button
                  key={index}
                  onClick={() => skipToStep(index)}
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-background border-2 border-muted-foreground/30 hover:border-primary transition-colors"
                  style={{ left: `${markerPosition}%` }}
                  title={demoSteps[index].title}
                />
              );
            })}
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={skipBack}
              disabled={currentStep === 0}
              className="h-8 w-8"
            >
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={togglePlay}
              className="h-10 w-10"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5 ml-0.5" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={skipForward}
              disabled={currentStep === demoSteps.length - 1}
              className="h-8 w-8"
            >
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground font-medium">
              {Math.floor(currentTime)}s / {TOTAL_DURATION}s
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMute}
              className="h-8 w-8"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Step Navigation Dots */}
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
