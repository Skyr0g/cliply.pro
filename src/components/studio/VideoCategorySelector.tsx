import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { 
  MessageSquare, 
  FileText, 
  Music, 
  Newspaper, 
  Film, 
  UserCircle,
  Sparkles,
  ChevronDown,
  Heart,
  Star,
  Search,
  Tag,
  X,
  Plus,
  Trash2,
  User,
  ArrowUpDown,
  Clock,
  SortAsc,
  TrendingUp,
  Eye,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  allExamplesByCategory, 
  searchExamples,
  type VideoExample 
} from '@/data/videoExamplesDatabase';
import { supabase } from '@/integrations/supabase/client';
import { CustomExampleForm } from './CustomExampleForm';
import { toast } from '@/hooks/use-toast';

type SortOption = 'default' | 'alphabetical' | 'popularity' | 'newest';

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
}

const categories: CategoryConfig[] = [
  {
    id: 'prompt-to-video',
    name: 'Prompt to Video',
    description: 'Generate video from text description',
    icon: MessageSquare,
  },
  {
    id: 'script-to-video',
    name: 'Script to Video',
    description: 'Turn your script into a video with narration',
    icon: FileText,
  },
  {
    id: 'music-to-video',
    name: 'Music to Video',
    description: 'Create visuals synchronized to music',
    icon: Music,
  },
  {
    id: 'article-to-video',
    name: 'Article to Video',
    description: 'Transform articles into engaging videos',
    icon: Newspaper,
  },
  {
    id: 'audio-video-to-video',
    name: 'Audio/Video to Video',
    description: 'Transform existing media into new content',
    icon: Film,
  },
  {
    id: 'talking-avatar',
    name: 'Talking Avatar',
    description: 'Create AI-powered talking avatars',
    icon: UserCircle,
  }
];

interface VideoCategorySelectorProps {
  selectedCategory: VideoCategory | null;
  onCategoryChange: (category: VideoCategory) => void;
  onExampleSelect: (example: CategoryExample) => void;
  selectedExampleId?: string | null;
}

const FAVORITES_STORAGE_KEY = 'video-example-favorites';

const loadFavorites = (): string[] => {
  try {
    const stored = localStorage.getItem(FAVORITES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveFavorites = (favorites: string[]) => {
  localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
};

export const VideoCategorySelector = ({
  selectedCategory,
  onCategoryChange,
  onExampleSelect,
  selectedExampleId
}: VideoCategorySelectorProps) => {
  const [showAllExamples, setShowAllExamples] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [dialogTab, setDialogTab] = useState<'all' | 'favorites' | 'custom'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customExamples, setCustomExamples] = useState<VideoExample[]>([]);
  const [isLoadingCustom, setIsLoadingCustom] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [previewExample, setPreviewExample] = useState<VideoExample | null>(null);

  const fetchCustomExamples = useCallback(async () => {
    if (!selectedCategory) return;
    
    setIsLoadingCustom(true);
    try {
      const { data, error } = await supabase
        .from('custom_video_examples')
        .select('*')
        .eq('category', selectedCategory)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mapped: VideoExample[] = (data || []).map(ex => ({
        id: `custom-${ex.id}`,
        title: ex.title,
        description: ex.description,
        thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&h=200&fit=crop',
        prompt: ex.prompt || undefined,
        script: ex.script || undefined,
        tags: ex.tags || []
      }));

      setCustomExamples(mapped);
    } catch (error) {
      console.error('Error fetching custom examples:', error);
    } finally {
      setIsLoadingCustom(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    setFavorites(loadFavorites());
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchCustomExamples();
    }
  }, [selectedCategory, fetchCustomExamples]);

  // Reset search, tags, and sort when dialog closes
  useEffect(() => {
    if (!showAllExamples) {
      setSearchQuery('');
      setSelectedTags([]);
      setSortOption('default');
    }
  }, [showAllExamples]);

  // Sort function for examples
  const sortExamples = useCallback((examples: VideoExample[], sort: SortOption): VideoExample[] => {
    if (sort === 'default') return examples;
    
    const sorted = [...examples];
    switch (sort) {
      case 'alphabetical':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      case 'popularity':
        // Sort by favorites first, then by title
        return sorted.sort((a, b) => {
          const aFav = favorites.includes(a.id) ? 1 : 0;
          const bFav = favorites.includes(b.id) ? 1 : 0;
          if (bFav !== aFav) return bFav - aFav;
          return a.title.localeCompare(b.title);
        });
      case 'newest':
        // For custom examples, sort by id (which contains timestamp info)
        // For built-in examples, keep original order (already sorted by default)
        return sorted.sort((a, b) => {
          const aIsCustom = a.id.startsWith('custom-');
          const bIsCustom = b.id.startsWith('custom-');
          if (aIsCustom && bIsCustom) {
            return b.id.localeCompare(a.id); // Newer first
          }
          if (aIsCustom) return -1; // Custom examples first
          if (bIsCustom) return 1;
          return 0;
        });
      default:
        return sorted;
    }
  }, [favorites]);

  const selectedConfig = categories.find(c => c.id === selectedCategory);

  const allExamples = useMemo(() => {
    if (!selectedCategory) return [];
    return allExamplesByCategory[selectedCategory] || [];
  }, [selectedCategory]);

  // Extract all unique tags from examples (including custom)
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    [...allExamples, ...customExamples].forEach(ex => {
      ex.tags?.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [allExamples, customExamples]);

  const displayedExamples = useMemo(() => {
    let filtered = searchExamples(allExamples, searchQuery);
    if (selectedTags.length > 0) {
      filtered = filtered.filter(ex => 
        selectedTags.some(tag => ex.tags?.includes(tag))
      );
    }
    const sorted = sortExamples(filtered, sortOption);
    // Put selected example first
    if (selectedExampleId) {
      const idx = sorted.findIndex(ex => ex.id === selectedExampleId);
      if (idx > 0) {
        const [selected] = sorted.splice(idx, 1);
        sorted.unshift(selected);
      }
    }
    return sorted;
  }, [allExamples, searchQuery, selectedTags, sortOption, sortExamples, selectedExampleId]);

  const displayedCustomExamples = useMemo(() => {
    let filtered = searchExamples(customExamples, searchQuery);
    if (selectedTags.length > 0) {
      filtered = filtered.filter(ex => 
        selectedTags.some(tag => ex.tags?.includes(tag))
      );
    }
    return sortExamples(filtered, sortOption);
  }, [customExamples, searchQuery, selectedTags, sortOption, sortExamples]);

  const handleDeleteCustomExample = async (exampleId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const dbId = exampleId.replace('custom-', '');
    
    try {
      const { error } = await supabase
        .from('custom_video_examples')
        .delete()
        .eq('id', dbId);

      if (error) throw error;

      setCustomExamples(prev => prev.filter(ex => ex.id !== exampleId));
      toast({
        title: "Example deleted",
        description: "Your custom example has been removed."
      });
    } catch (error) {
      console.error('Error deleting example:', error);
      toast({
        title: "Error",
        description: "Failed to delete example.",
        variant: "destructive"
      });
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag]
    );
  };

  const previewExamples = useMemo(() => {
    const shuffled = [...allExamples].sort(() => Math.random() - 0.5);
    const selected = selectedExampleId ? allExamples.find(ex => ex.id === selectedExampleId) : null;
    if (selected) {
      const others = shuffled.filter(ex => ex.id !== selectedExampleId).slice(0, 7);
      return [selected, ...others];
    }
    return shuffled.slice(0, 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allExamples, selectedExampleId, selectedCategory]);

  const handleCategoryClick = (categoryId: VideoCategory) => {
    onCategoryChange(categoryId);
  };

  const handleExampleClick = (example: VideoExample) => {
    setPreviewExample(example);
  };

  const handleConfirmSelect = () => {
    if (previewExample) {
      onExampleSelect(previewExample);
      setPreviewExample(null);
      setShowAllExamples(false);
    }
  };

  const toggleFavorite = (exampleId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => {
      const newFavorites = prev.includes(exampleId)
        ? prev.filter(id => id !== exampleId)
        : [...prev, exampleId];
      saveFavorites(newFavorites);
      return newFavorites;
    });
  };

  const isFavorite = (exampleId: string) => favorites.includes(exampleId);

  const favoriteExamples = useMemo(() => {
    return allExamples.filter(ex => isFavorite(ex.id));
  }, [allExamples, favorites]);

  const filteredFavorites = useMemo(() => {
    let filtered = searchExamples(favoriteExamples, searchQuery);
    if (selectedTags.length > 0) {
      filtered = filtered.filter(ex => 
        selectedTags.some(tag => ex.tags?.includes(tag))
      );
    }
    return sortExamples(filtered, sortOption);
  }, [favoriteExamples, searchQuery, selectedTags, sortOption, sortExamples]);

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
        {selectedCategory && selectedCategory !== 'article-to-video' && selectedConfig && (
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
                  Examples ({allExamples.length})
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAllExamples(true)}
                  className="h-7 text-xs"
                >
                  View all <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible" style={{ WebkitOverflowScrolling: 'touch' }}>
                {previewExamples.map((example, index) => (
                  <motion.button
                    key={example.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => handleExampleClick(example)}
                    className={cn(
                      "group relative overflow-hidden rounded-md border transition-all flex-shrink-0 w-[calc(25%-6px)] sm:w-auto",
                      selectedExampleId === example.id
                        ? "border-primary ring-1 ring-primary/30"
                        : "border-border hover:border-primary/50"
                    )}
                    style={{ touchAction: 'manipulation' }}
                  >
                    <div className="aspect-video relative">
                      <img
                        src={example.thumbnail}
                        alt={example.title}
                        className="w-full h-full object-cover"
                        draggable={false}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <button
                        onClick={(e) => toggleFavorite(example.id, e)}
                        className="absolute top-1 right-1 z-10 p-0.5 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
                        style={{ touchAction: 'manipulation' }}
                      >
                        <Heart 
                          className={cn(
                            "w-2.5 h-2.5 transition-colors",
                            isFavorite(example.id) 
                              ? "fill-red-500 text-red-500" 
                              : "text-white/70 hover:text-white"
                          )} 
                        />
                      </button>
                      {selectedExampleId === example.id ? (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-3 h-3 text-primary-foreground" />
                          </div>
                        </div>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                          <div className="w-6 h-6 rounded-full bg-primary/90 flex items-center justify-center">
                            <Sparkles className="w-3 h-3 text-primary-foreground" />
                          </div>
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 px-1 pb-0.5">
                        <p className="text-white text-[9px] font-medium truncate">
                          {example.title}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View More Dialog */}
      <Dialog open={showAllExamples} onOpenChange={setShowAllExamples}>
        <DialogContent className="max-w-4xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedConfig && (
                <>
                  <selectedConfig.icon className="w-5 h-5 text-primary" />
                  {selectedConfig.name} Examples
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          
          {/* Search and Sort Row */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search examples by title, description, or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-muted transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <Select value={sortOption} onValueChange={(v) => setSortOption(v as SortOption)}>
              <SelectTrigger className="w-[160px]">
                <ArrowUpDown className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">
                  <div className="flex items-center gap-2">
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    Default
                  </div>
                </SelectItem>
                <SelectItem value="alphabetical">
                  <div className="flex items-center gap-2">
                    <SortAsc className="w-3.5 h-3.5" />
                    Alphabetical
                  </div>
                </SelectItem>
                <SelectItem value="popularity">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Popularity
                  </div>
                </SelectItem>
                <SelectItem value="newest">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" />
                    Newest
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tag Filter Chips */}
          {allTags.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Tag className="w-3.5 h-3.5" />
                <span>Filter by tags</span>
                {selectedTags.length > 0 && (
                  <button
                    onClick={() => setSelectedTags([])}
                    className="text-primary hover:underline ml-auto"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <ScrollArea className="w-full">
                <div className="flex gap-1.5 pb-2 flex-wrap max-h-20">
                  {allTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap",
                        selectedTags.includes(tag)
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
          
          <Tabs value={dialogTab} onValueChange={(v) => setDialogTab(v as 'all' | 'favorites' | 'custom')} className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="all" className="gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                All {searchQuery && `(${displayedExamples.length})`}
              </TabsTrigger>
              <TabsTrigger value="favorites" className="gap-1.5">
                <Star className="w-3.5 h-3.5" />
                Favorites ({searchQuery || selectedTags.length > 0 ? filteredFavorites.length : favoriteExamples.length})
              </TabsTrigger>
              <TabsTrigger value="custom" className="gap-1.5">
                <User className="w-3.5 h-3.5" />
                My Examples ({displayedCustomExamples.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-0">
              <ScrollArea className={cn("pr-4", selectedTags.length > 0 ? "h-[calc(85vh-300px)]" : "h-[calc(85vh-260px)]")}>
                {displayedExamples.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Search className="w-12 h-12 text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground text-sm">No examples found</p>
                    <p className="text-muted-foreground/70 text-xs mt-1">
                      Try a different search term or tag
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {displayedExamples.map((example, index) => (
                      <motion.button
                        key={example.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: Math.min(index * 0.01, 0.3) }}
                        onClick={() => handleExampleClick(example)}
                        className={cn(
                          "group relative overflow-hidden rounded-lg border transition-all text-left",
                          selectedExampleId === example.id
                            ? "border-primary ring-2 ring-primary/30"
                            : "border-border hover:border-primary"
                        )}
                      >
                        <div className="aspect-video relative">
                          <img
                            src={example.thumbnail}
                            alt={example.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                          <button
                            onClick={(e) => toggleFavorite(example.id, e)}
                            className="absolute top-1.5 right-1.5 z-10 p-1.5 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
                          >
                            <Heart 
                              className={cn(
                                "w-4 h-4 transition-colors",
                                isFavorite(example.id) 
                                  ? "fill-red-500 text-red-500" 
                                  : "text-white/70 hover:text-white"
                              )} 
                            />
                          </button>
                          {selectedExampleId === example.id ? (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                                <Check className="w-5 h-5 text-primary-foreground" />
                              </div>
                            </div>
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                              <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center">
                                <Sparkles className="w-5 h-5 text-primary-foreground" />
                              </div>
                            </div>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 p-2">
                            <p className="text-white text-xs font-medium truncate">
                              {example.title}
                            </p>
                            <p className="text-white/70 text-[10px] truncate">
                              {example.description}
                            </p>
                          </div>
                        </div>
                        {/* Tags preview */}
                        {example.tags && example.tags.length > 0 && (
                          <div className="absolute top-1.5 left-1.5 flex gap-1 max-w-[60%] overflow-hidden">
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-black/50 text-white/80 truncate">
                              {example.tags[0]}
                            </span>
                          </div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="favorites" className="mt-0">
              <ScrollArea className={cn("pr-4", selectedTags.length > 0 ? "h-[calc(85vh-300px)]" : "h-[calc(85vh-260px)]")}>
                {(searchQuery || selectedTags.length > 0 ? filteredFavorites : favoriteExamples).length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Heart className="w-12 h-12 text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground text-sm">
                      {searchQuery || selectedTags.length > 0 ? 'No matching favorites' : 'No favorites yet'}
                    </p>
                    <p className="text-muted-foreground/70 text-xs mt-1">
                      {searchQuery || selectedTags.length > 0
                        ? 'Try a different search term or tag'
                        : 'Click the heart icon on any example to save it here'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {(searchQuery || selectedTags.length > 0 ? filteredFavorites : favoriteExamples).map((example, index) => (
                      <motion.button
                        key={example.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: Math.min(index * 0.01, 0.3) }}
                        onClick={() => handleExampleClick(example)}
                        className="group relative overflow-hidden rounded-lg border border-border hover:border-primary transition-all text-left"
                      >
                        <div className="aspect-video relative">
                          <img
                            src={example.thumbnail}
                            alt={example.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                          <button
                            onClick={(e) => toggleFavorite(example.id, e)}
                            className="absolute top-1.5 right-1.5 z-10 p-1.5 rounded-full bg-black/40 hover:bg-black/60 transition-colors"
                          >
                            <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                          </button>
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center">
                              <Sparkles className="w-5 h-5 text-primary-foreground" />
                            </div>
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 p-2">
                            <p className="text-white text-xs font-medium truncate">
                              {example.title}
                            </p>
                            <p className="text-white/70 text-[10px] truncate">
                              {example.description}
                            </p>
                          </div>
                        </div>
                        {/* Tags preview */}
                        {example.tags && example.tags.length > 0 && (
                          <div className="absolute top-1.5 left-1.5 flex gap-1 max-w-[60%] overflow-hidden">
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-black/50 text-white/80 truncate">
                              {example.tags[0]}
                            </span>
                          </div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="custom" className="mt-0">
              <div className="mb-3">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowCustomForm(true)}
                  className="gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Add Custom Example
                </Button>
              </div>
              <ScrollArea className={cn("pr-4", selectedTags.length > 0 ? "h-[calc(85vh-340px)]" : "h-[calc(85vh-300px)]")}>
                {isLoadingCustom ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
                  </div>
                ) : displayedCustomExamples.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <User className="w-12 h-12 text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground text-sm">
                      {searchQuery || selectedTags.length > 0 ? 'No matching examples' : 'No custom examples yet'}
                    </p>
                    <p className="text-muted-foreground/70 text-xs mt-1">
                      {searchQuery || selectedTags.length > 0
                        ? 'Try a different search term or tag'
                        : 'Create your own reusable prompts and scripts'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {displayedCustomExamples.map((example, index) => (
                      <motion.button
                        key={example.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: Math.min(index * 0.01, 0.3) }}
                        onClick={() => handleExampleClick(example)}
                        className="group relative overflow-hidden rounded-lg border border-border hover:border-primary transition-all text-left"
                      >
                        <div className="aspect-video relative bg-gradient-to-br from-primary/20 to-primary/5">
                          <div className="absolute inset-0 flex items-center justify-center">
                            <User className="w-8 h-8 text-primary/40" />
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                          <button
                            onClick={(e) => handleDeleteCustomExample(example.id, e)}
                            className="absolute top-1.5 right-1.5 z-10 p-1.5 rounded-full bg-black/40 hover:bg-destructive/80 transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-white/70 hover:text-white" />
                          </button>
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            <div className="w-10 h-10 rounded-full bg-primary/90 flex items-center justify-center">
                              <Sparkles className="w-5 h-5 text-primary-foreground" />
                            </div>
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 p-2">
                            <p className="text-white text-xs font-medium truncate">
                              {example.title}
                            </p>
                            <p className="text-white/70 text-[10px] truncate">
                              {example.description}
                            </p>
                          </div>
                        </div>
                        {example.tags && example.tags.length > 0 && (
                          <div className="absolute top-1.5 left-1.5 flex gap-1 max-w-[60%] overflow-hidden">
                            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-black/50 text-white/80 truncate">
                              {example.tags[0]}
                            </span>
                          </div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Custom Example Form */}
      {selectedCategory && (
        <CustomExampleForm
          open={showCustomForm}
          onOpenChange={setShowCustomForm}
          category={selectedCategory}
          onSuccess={fetchCustomExamples}
        />
      )}

      {/* Example Preview Modal */}
      <Dialog open={!!previewExample} onOpenChange={(open) => !open && setPreviewExample(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              Preview Example
            </DialogTitle>
          </DialogHeader>
          
          {previewExample && (
            <div className="space-y-4">
              {/* Thumbnail and Title */}
              <div className="relative rounded-lg overflow-hidden">
                {previewExample.id.startsWith('custom-') ? (
                  <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <User className="w-16 h-16 text-primary/40" />
                  </div>
                ) : (
                  <img
                    src={previewExample.thumbnail}
                    alt={previewExample.title}
                    className="w-full aspect-video object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-white text-lg font-semibold">{previewExample.title}</h3>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                <p className="text-sm text-foreground">{previewExample.description}</p>
              </div>

              {/* Tags */}
              {previewExample.tags && previewExample.tags.length > 0 && (
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-muted-foreground">Tags</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {previewExample.tags.map(tag => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Prompt */}
              {previewExample.prompt && (
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-muted-foreground">Prompt</h4>
                  <div className="bg-muted/50 rounded-lg p-3 max-h-32 overflow-y-auto">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{previewExample.prompt}</p>
                  </div>
                </div>
              )}

              {/* Script */}
              {previewExample.script && (
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-muted-foreground">Script</h4>
                  <div className="bg-muted/50 rounded-lg p-3 max-h-40 overflow-y-auto">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{previewExample.script}</p>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setPreviewExample(null)}>
                  Cancel
                </Button>
                <Button onClick={handleConfirmSelect} className="gap-1.5">
                  <Check className="w-4 h-4" />
                  Use This Example
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export { categories };
export type { CategoryExample };
