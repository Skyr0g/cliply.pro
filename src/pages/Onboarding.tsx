import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Users,
  Calendar,
  BarChart3,
  Upload,
  Clock,
  Palette,
  CheckCircle2,
  Play,
  Share2,
  Layers,
  Zap,
  Target,
  TrendingUp,
} from 'lucide-react';

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  features: {
    title: string;
    description: string;
    icon: React.ReactNode;
  }[];
  image?: string;
  tip?: string;
}

const steps: OnboardingStep[] = [
  {
    id: 1,
    title: 'Welcome to Social Media Manager',
    description:
      'Manage all your social media accounts in one place. Schedule posts, track analytics, and grow your audience across multiple platforms.',
    icon: <Share2 className="h-8 w-8" />,
    features: [
      {
        title: 'Multi-Platform Support',
        description: 'Connect Instagram, TikTok, Facebook, and YouTube',
        icon: <Users className="h-5 w-5" />,
      },
      {
        title: 'Unified Dashboard',
        description: 'See all your accounts and posts in one view',
        icon: <Layers className="h-5 w-5" />,
      },
      {
        title: 'Real-time Sync',
        description: 'Automatic synchronization with your accounts',
        icon: <Zap className="h-5 w-5" />,
      },
    ],
    tip: 'Connect at least one social media account to get started.',
  },
  {
    id: 2,
    title: 'Connect Your Accounts',
    description:
      'Link your social media accounts to start publishing content directly from cliply.pro. OAuth ensures secure authentication.',
    icon: <Users className="h-8 w-8" />,
    features: [
      {
        title: 'Secure OAuth Connection',
        description: 'Your credentials are never stored on our servers',
        icon: <CheckCircle2 className="h-5 w-5" />,
      },
      {
        title: 'Multiple Accounts',
        description: 'Connect several accounts from the same platform',
        icon: <Users className="h-5 w-5" />,
      },
      {
        title: 'Brand Profiles',
        description: 'Organize accounts into groups for agencies',
        icon: <Palette className="h-5 w-5" />,
      },
    ],
    tip: 'Brand profiles help agencies manage multiple clients separately.',
  },
  {
    id: 3,
    title: 'Create Campaigns',
    description:
      'Organize your content into campaigns. Plan and schedule multiple posts at once, assign tags, and track performance per campaign.',
    icon: <Layers className="h-8 w-8" />,
    features: [
      {
        title: 'Bulk Scheduling',
        description: 'Schedule entire campaigns in one go',
        icon: <Calendar className="h-5 w-5" />,
      },
      {
        title: 'Campaign Tags',
        description: 'Categorize and filter campaigns easily',
        icon: <Target className="h-5 w-5" />,
      },
      {
        title: 'Performance Tracking',
        description: 'Monitor results per campaign',
        icon: <TrendingUp className="h-5 w-5" />,
      },
    ],
    tip: 'Use campaigns for product launches, seasonal promotions, or content series.',
  },
  {
    id: 4,
    title: 'Schedule Your Posts',
    description:
      'Use the calendar view to visualize your content schedule. Drag and drop to reschedule, edit posts, and manage publishing queues.',
    icon: <Calendar className="h-8 w-8" />,
    features: [
      {
        title: 'Calendar View',
        description: 'Monthly, weekly, and list views available',
        icon: <Calendar className="h-5 w-5" />,
      },
      {
        title: 'Drag & Drop',
        description: 'Easily move posts between dates and times',
        icon: <ArrowRight className="h-5 w-5" />,
      },
      {
        title: 'Publishing Queues',
        description: 'Set automatic time slots for consistent posting',
        icon: <Clock className="h-5 w-5" />,
      },
    ],
    tip: 'Publishing queues automatically fill the next available time slot for your posts.',
  },
  {
    id: 5,
    title: 'Track Your Analytics',
    description:
      'Monitor your performance with detailed analytics. Track follower growth, engagement rates, and post performance over time.',
    icon: <BarChart3 className="h-8 w-8" />,
    features: [
      {
        title: 'Post Statistics',
        description: 'Views, likes, comments, shares, and reach',
        icon: <BarChart3 className="h-5 w-5" />,
      },
      {
        title: 'Follower Growth',
        description: 'Track daily, weekly, and monthly growth trends',
        icon: <TrendingUp className="h-5 w-5" />,
      },
      {
        title: 'Historical Data',
        description: 'Up to 90 days of analytics history',
        icon: <Clock className="h-5 w-5" />,
      },
    ],
    tip: 'Check analytics regularly to understand what content resonates with your audience.',
  },
  {
    id: 6,
    title: 'Power Tools',
    description:
      'Supercharge your workflow with advanced tools: bulk CSV upload, automated queues, and brand profile management.',
    icon: <Upload className="h-8 w-8" />,
    features: [
      {
        title: 'Bulk CSV Upload',
        description: 'Import up to 100 posts from a CSV file',
        icon: <Upload className="h-5 w-5" />,
      },
      {
        title: 'Auto Queues',
        description: 'Set recurring time slots for automatic scheduling',
        icon: <Clock className="h-5 w-5" />,
      },
      {
        title: 'Retry Failed Posts',
        description: 'One-click retry for posts that failed to publish',
        icon: <ArrowRight className="h-5 w-5" />,
      },
    ],
    tip: 'Download the CSV template to see the required format for bulk uploads.',
  },
];

const Onboarding = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isDemo, setIsDemo] = useState(false);

  const progress = ((currentStep + 1) / steps.length) * 100;
  const step = steps[currentStep];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      navigate('/auth');
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    navigate('/auth');
  };

  const startDemo = () => {
    setIsDemo(true);
    setCurrentStep(0);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-xl font-heading font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              cliply.pro
            </span>
          </Link>
          <Button variant="ghost" onClick={handleSkip}>
            Skip Tutorial
          </Button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="container mx-auto px-4 pt-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Step {currentStep + 1} of {steps.length}
            </span>
            <span className="text-sm font-medium text-primary">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Step Header */}
              <div className="text-center mb-12">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 mb-6"
                >
                  <div className="text-primary">{step.icon}</div>
                </motion.div>
                <motion.h1
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-3xl md:text-4xl font-heading font-bold mb-4"
                >
                  {step.title}
                </motion.h1>
                <motion.p
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-lg text-muted-foreground max-w-2xl mx-auto"
                >
                  {step.description}
                </motion.p>
              </div>

              {/* Features Grid */}
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                {step.features.map((feature, index) => (
                  <motion.div
                    key={feature.title}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                  >
                    <Card className="h-full bg-card/50 border-border/50 hover:border-primary/50 transition-colors">
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                          <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                            {feature.icon}
                          </div>
                          <div>
                            <h3 className="font-semibold mb-1">{feature.title}</h3>
                            <p className="text-sm text-muted-foreground">
                              {feature.description}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* Tip */}
              {step.tip && (
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="bg-accent/10 border border-accent/30 rounded-xl p-4 mb-8"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-accent/20 text-accent-foreground shrink-0">
                      <Zap className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-accent-foreground">Pro Tip</p>
                      <p className="text-sm text-muted-foreground mt-1">{step.tip}</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step Indicator Dots */}
              <div className="flex items-center justify-center gap-2 mb-8">
                {steps.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentStep(index)}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                      index === currentStep
                        ? 'bg-primary w-8'
                        : index < currentStep
                        ? 'bg-primary/60'
                        : 'bg-muted-foreground/30'
                    }`}
                    aria-label={`Go to step ${index + 1}`}
                  />
                ))}
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={handlePrev}
                  disabled={currentStep === 0}
                  className="gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button onClick={handleNext} className="gap-2">
                  {currentStep === steps.length - 1 ? (
                    <>
                      Get Started
                      <Sparkles className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Floating CTA for Demo Mode */}
      {!isDemo && currentStep === 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
        >
          <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-primary/30 backdrop-blur-md">
            <CardContent className="py-3 px-6">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Play className="h-4 w-4 text-primary" />
                  <span>Want to see it in action?</span>
                </div>
                <Button size="sm" variant="default" onClick={() => navigate('/studio?tab=social')}>
                  Try Live Demo
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default Onboarding;
