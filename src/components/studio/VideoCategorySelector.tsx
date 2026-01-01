import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { 
  MessageSquare, 
  FileText, 
  Music, 
  Newspaper, 
  Film, 
  UserCircle,
  Play,
  ChevronDown,
  ChevronUp,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export type VideoCategory = 
  | 'prompt-to-video' 
  | 'script-to-video' 
  | 'music-to-video' 
  | 'article-to-video' 
  | 'audio-video-to-video' 
  | 'talking-avatar';

interface CategoryExample {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  prompt?: string;
  script?: string;
}

interface CategoryConfig {
  id: VideoCategory;
  name: string;
  description: string;
  icon: React.ElementType;
  examples: CategoryExample[];
}

const categories: CategoryConfig[] = [
  {
    id: 'prompt-to-video',
    name: 'Prompt to Video',
    description: 'Generate video from text description',
    icon: MessageSquare,
    examples: [
      {
        id: 'ptv-1',
        title: 'Cinematic Nature',
        description: 'Drone shot over mountains at sunset',
        thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop',
        prompt: 'Cinematic drone shot flying over snow-capped mountains at golden hour, lens flare, epic scale, 4K quality'
      },
      {
        id: 'ptv-2',
        title: 'Urban Timelapse',
        description: 'City skyline day to night transition',
        thumbnail: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=300&h=200&fit=crop',
        prompt: 'Timelapse of city skyline transitioning from day to night, lights turning on, stars appearing, smooth motion'
      },
      {
        id: 'ptv-3',
        title: 'Ocean Waves',
        description: 'Peaceful ocean waves on sandy beach',
        thumbnail: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=300&h=200&fit=crop',
        prompt: 'Slow motion waves crashing on pristine sandy beach, crystal clear turquoise water, tropical paradise'
      }
    ]
  },
  {
    id: 'script-to-video',
    name: 'Script to Video',
    description: 'Turn your script into a video with narration',
    icon: FileText,
    examples: [
      {
        id: 'stv-1',
        title: 'Product Explainer',
        description: 'Professional product showcase',
        thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=200&fit=crop',
        script: 'Introducing the future of productivity. Our revolutionary tool helps you work smarter, not harder. With AI-powered features, you can accomplish more in less time.'
      },
      {
        id: 'stv-2',
        title: 'Motivational Video',
        description: 'Inspiring story with narration',
        thumbnail: 'https://images.unsplash.com/photo-1504805572947-34fad45aed93?w=300&h=200&fit=crop',
        script: 'Every great journey begins with a single step. Today is the day you start building the life you have always dreamed of. Believe in yourself and take action.'
      },
      {
        id: 'stv-3',
        title: 'Educational Content',
        description: 'Learning made engaging',
        thumbnail: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=300&h=200&fit=crop',
        script: 'Did you know that the human brain processes images 60,000 times faster than text? This is why video content is so powerful for learning and retention.'
      }
    ]
  },
  {
    id: 'music-to-video',
    name: 'Music to Video',
    description: 'Create visuals synchronized to music',
    icon: Music,
    examples: [
      {
        id: 'mtv-1',
        title: 'Music Visualizer',
        description: 'Abstract audio-reactive visuals',
        thumbnail: 'https://images.unsplash.com/photo-1614149162883-504ce4d13909?w=300&h=200&fit=crop',
        prompt: 'Abstract colorful audio visualizer, neon waves pulsing to music, dark background, electronic aesthetic'
      },
      {
        id: 'mtv-2',
        title: 'Lyric Video',
        description: 'Animated lyrics with motion',
        thumbnail: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=200&fit=crop',
        prompt: 'Kinetic typography animation, words flowing and dancing, modern minimal design, smooth transitions'
      },
      {
        id: 'mtv-3',
        title: 'Concert Ambiance',
        description: 'Live performance atmosphere',
        thumbnail: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=300&h=200&fit=crop',
        prompt: 'Concert stage with dramatic lighting, crowd silhouettes, smoke effects, energetic atmosphere'
      }
    ]
  },
  {
    id: 'article-to-video',
    name: 'Article to Video',
    description: 'Transform articles into engaging videos',
    icon: Newspaper,
    examples: [
      {
        id: 'atv-1',
        title: 'News Summary',
        description: 'Breaking news style video',
        thumbnail: 'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=300&h=200&fit=crop',
        prompt: 'Professional news broadcast style, clean graphics, headline animations, authoritative tone'
      },
      {
        id: 'atv-2',
        title: 'Blog Post Video',
        description: 'Personal blog content',
        thumbnail: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=300&h=200&fit=crop',
        prompt: 'Cozy lifestyle aesthetic, soft lighting, personal storytelling visuals, authentic feel'
      },
      {
        id: 'atv-3',
        title: 'Tech Review',
        description: 'Tech product breakdown',
        thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&h=200&fit=crop',
        prompt: 'Modern tech review style, clean product shots, animated specifications, professional presentation'
      }
    ]
  },
  {
    id: 'audio-video-to-video',
    name: 'Audio/Video to Video',
    description: 'Transform existing media into new content',
    icon: Film,
    examples: [
      {
        id: 'avv-1',
        title: 'Podcast Clip',
        description: 'Turn podcast into video',
        thumbnail: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=300&h=200&fit=crop',
        prompt: 'Podcast studio visualization, waveform animation, speaker avatars, engaging captions'
      },
      {
        id: 'avv-2',
        title: 'Video Remix',
        description: 'Remix and enhance video',
        thumbnail: 'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=300&h=200&fit=crop',
        prompt: 'Dynamic video editing effects, color grading, smooth transitions, modern style'
      },
      {
        id: 'avv-3',
        title: 'Voice Over Video',
        description: 'Add visuals to audio',
        thumbnail: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=300&h=200&fit=crop',
        prompt: 'Professional voiceover visualization, matching visuals to narration, seamless sync'
      }
    ]
  },
  {
    id: 'talking-avatar',
    name: 'Talking Avatar',
    description: 'Create AI-powered talking avatars',
    icon: UserCircle,
    examples: [
      {
        id: 'ta-1',
        title: 'Professional Presenter',
        description: 'Business presentation style',
        thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=200&fit=crop',
        prompt: 'Professional business presenter, clean background, confident expression, corporate attire'
      },
      {
        id: 'ta-2',
        title: 'Friendly Instructor',
        description: 'Educational teaching style',
        thumbnail: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=200&fit=crop',
        prompt: 'Friendly teacher avatar, warm smile, casual professional look, welcoming presence'
      },
      {
        id: 'ta-3',
        title: 'Social Influencer',
        description: 'Casual social media style',
        thumbnail: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&h=200&fit=crop',
        prompt: 'Young trendy influencer, vibrant background, energetic expression, social media aesthetic'
      }
    ]
  }
];

interface VideoCategorySelectorProps {
  selectedCategory: VideoCategory | null;
  onCategoryChange: (category: VideoCategory) => void;
  onExampleSelect: (example: CategoryExample) => void;
}

export const VideoCategorySelector = ({
  selectedCategory,
  onCategoryChange,
  onExampleSelect
}: VideoCategorySelectorProps) => {
  const [expandedCategory, setExpandedCategory] = useState<VideoCategory | null>(null);

  const selectedConfig = categories.find(c => c.id === selectedCategory);

  const handleCategoryClick = (categoryId: VideoCategory) => {
    onCategoryChange(categoryId);
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
  };

  return (
    <div className="space-y-4">
      <label className="text-sm font-medium mb-2 block">
        Choose video type
      </label>
      
      {/* Category Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {categories.map((category) => {
          const Icon = category.icon;
          const isSelected = selectedCategory === category.id;
          const isExpanded = expandedCategory === category.id;
          
          return (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className={cn(
                'p-3 rounded-xl border-2 transition-all text-left',
                isSelected
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50 bg-card/50'
              )}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className={cn(
                  'w-4 h-4',
                  isSelected ? 'text-primary' : 'text-muted-foreground'
                )} />
                <span className={cn(
                  'text-xs font-medium truncate',
                  isSelected ? 'text-primary' : 'text-foreground'
                )}>
                  {category.name}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground line-clamp-1">
                {category.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Examples Section */}
      <AnimatePresence>
        {selectedCategory && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">
                  Examples
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setExpandedCategory(
                    expandedCategory === selectedCategory ? null : selectedCategory
                  )}
                  className="h-7 text-xs"
                >
                  {expandedCategory === selectedCategory ? (
                    <>Hide <ChevronUp className="w-3 h-3 ml-1" /></>
                  ) : (
                    <>Show all <ChevronDown className="w-3 h-3 ml-1" /></>
                  )}
                </Button>
              </div>

              <div className={cn(
                'grid gap-2 transition-all',
                expandedCategory === selectedCategory 
                  ? 'grid-cols-1 sm:grid-cols-3' 
                  : 'grid-cols-3'
              )}>
                {selectedConfig?.examples.map((example, index) => (
                  <motion.button
                    key={example.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => onExampleSelect(example)}
                    className={cn(
                      'group relative overflow-hidden rounded-lg border border-border hover:border-primary/50 transition-all',
                      expandedCategory !== selectedCategory && index > 2 && 'hidden'
                    )}
                  >
                    <div className="aspect-video relative">
                      <img
                        src={example.thumbnail}
                        alt={example.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center">
                          <Sparkles className="w-5 h-5 text-primary-foreground" />
                        </div>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 p-2">
                        <p className="text-white text-xs font-medium truncate">
                          {example.title}
                        </p>
                        {expandedCategory === selectedCategory && (
                          <p className="text-white/70 text-[10px] truncate">
                            {example.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export { categories };
export type { CategoryExample };
