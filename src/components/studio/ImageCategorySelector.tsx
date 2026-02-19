import { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  User, 
  Mountain, 
  Package, 
  Palette, 
  Building2, 
  Rocket, 
  ChevronRight,
  Search,
  X,
  Heart,
  Star,
  Plus,
  Trash2,
  Eye,
  Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  ImageExample,
  ImageCategory,
  imageCategoryLabels,
  allImageExamplesByCategory,
  searchImageExamples,
} from '@/data/imageExamplesDatabase';
import { CustomImageExampleForm } from './CustomImageExampleForm';

export type { ImageCategory, ImageExample };
export { imageCategoryLabels };

export interface CategoryImageExample {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  prompt: string;
  tags?: string[];
}

interface ImageCategorySelectorProps {
  selectedCategory: ImageCategory | null;
  onCategoryChange: (category: ImageCategory | null) => void;
  onExampleSelect: (example: CategoryImageExample) => void;
  selectedExampleId?: string | null;
}

interface CustomExample {
  id: string;
  title: string;
  description: string;
  prompt: string;
  tags: string[];
  category: string;
}

type SortOption = 'default' | 'alphabetical' | 'popularity' | 'newest';

const categoryIcons: Record<ImageCategory, React.ElementType> = {
  'portrait': User,
  'landscape': Mountain,
  'product': Package,
  'abstract': Palette,
  'architecture': Building2,
  'scifi-fantasy': Rocket,
};

export const ImageCategorySelector = ({
  selectedCategory,
  onCategoryChange,
  onExampleSelect,
  selectedExampleId,
}: ImageCategorySelectorProps) => {
  const [showExamplesDialog, setShowExamplesDialog] = useState(false);
  const [dialogCategory, setDialogCategory] = useState<ImageCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'examples' | 'favorites' | 'custom'>('examples');
  const [customExamples, setCustomExamples] = useState<CustomExample[]>([]);
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [previewExample, setPreviewExample] = useState<ImageExample | CustomExample | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Load favorites from localStorage
  useEffect(() => {
    const savedFavorites = localStorage.getItem('image-favorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  // Load custom examples from Supabase
  useEffect(() => {
    const loadCustomExamples = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('custom_video_examples')
        .select('*')
        .eq('user_id', user.id)
        .like('category', 'image-%')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setCustomExamples(data.map(item => ({
          id: item.id,
          title: item.title,
          description: item.description,
          prompt: item.prompt || '',
          tags: item.tags || [],
          category: item.category,
        })));
      }
    };

    loadCustomExamples();
  }, []);

  const refreshCustomExamples = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('custom_video_examples')
      .select('*')
      .eq('user_id', user.id)
      .like('category', 'image-%')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setCustomExamples(data.map(item => ({
        id: item.id,
        title: item.title,
        description: item.description,
        prompt: item.prompt || '',
        tags: item.tags || [],
        category: item.category,
      })));
    }
  }, []);

  const toggleFavorite = useCallback((exampleId: string) => {
    setFavorites(prev => {
      const newFavorites = prev.includes(exampleId)
        ? prev.filter(id => id !== exampleId)
        : [...prev, exampleId];
      localStorage.setItem('image-favorites', JSON.stringify(newFavorites));
      return newFavorites;
    });
  }, []);

  const sortExamples = useCallback((examples: (ImageExample | CustomExample)[]) => {
    switch (sortOption) {
      case 'alphabetical':
        return [...examples].sort((a, b) => a.title.localeCompare(b.title));
      case 'popularity':
        return [...examples].sort((a, b) => {
          const aFav = favorites.includes(a.id) ? 1 : 0;
          const bFav = favorites.includes(b.id) ? 1 : 0;
          return bFav - aFav;
        });
      case 'newest':
        return [...examples].reverse();
      default:
        return examples;
    }
  }, [sortOption, favorites]);

  const currentExamples = useMemo(() => {
    if (!dialogCategory) return [];
    return allImageExamplesByCategory[dialogCategory] || [];
  }, [dialogCategory]);

  const displayedExamples = useMemo(() => {
    let examples = currentExamples;
    if (searchQuery) {
      examples = searchImageExamples(examples, searchQuery);
    }
    const sorted = [...sortExamples(examples)] as ImageExample[];
    if (selectedExampleId) {
      const idx = sorted.findIndex(ex => ex.id === selectedExampleId);
      if (idx > 0) {
        const [selected] = sorted.splice(idx, 1);
        sorted.unshift(selected);
      }
    }
    return sorted;
  }, [currentExamples, searchQuery, sortExamples, selectedExampleId]);

  const displayedCustomExamples = useMemo(() => {
    let examples = customExamples;
    if (searchQuery) {
      examples = examples.filter(ex =>
        ex.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.prompt?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return sortExamples(examples) as CustomExample[];
  }, [customExamples, searchQuery, sortExamples]);

  const filteredFavorites = useMemo(() => {
    const allExamples = Object.values(allImageExamplesByCategory).flat();
    const favExamples = allExamples.filter(ex => favorites.includes(ex.id));
    if (searchQuery) {
      return sortExamples(searchImageExamples(favExamples, searchQuery)) as ImageExample[];
    }
    return sortExamples(favExamples) as ImageExample[];
  }, [favorites, searchQuery, sortExamples]);

  const handleCategoryClick = (category: ImageCategory) => {
    onCategoryChange(category);
    setDialogCategory(category);
    setShowExamplesDialog(true);
    setActiveTab('examples');
  };

  const handleExampleClick = (example: ImageExample | CustomExample) => {
    setPreviewExample(example);
  };

  const handleConfirmSelect = () => {
    if (previewExample) {
      onExampleSelect({
        id: previewExample.id,
        title: previewExample.title,
        description: previewExample.description,
        thumbnail: 'thumbnail' in previewExample ? previewExample.thumbnail : '',
        prompt: previewExample.prompt || '',
        tags: previewExample.tags,
      });
      setShowExamplesDialog(false);
      setPreviewExample(null);
    }
  };

  const handleDeleteCustomExample = async (id: string) => {
    const { error } = await supabase
      .from('custom_video_examples')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Failed to delete example');
    } else {
      setCustomExamples(prev => prev.filter(ex => ex.id !== id));
      toast.success('Example deleted');
    }
  };

  const getCategoryExamplesCount = (category: ImageCategory) => {
    return allImageExamplesByCategory[category]?.length || 0;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">Choose image category</label>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {(Object.keys(imageCategoryLabels) as ImageCategory[]).map((category) => {
          const Icon = categoryIcons[category];
          const isSelected = selectedCategory === category;
          const count = getCategoryExamplesCount(category);

          return (
            <motion.button
              key={category}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleCategoryClick(category)}
              className={cn(
                'relative p-4 rounded-xl border-2 transition-all text-left group',
                isSelected
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50 bg-card/50'
              )}
            >
              <div className="flex items-start justify-between mb-2">
                <div className={cn(
                  'p-2 rounded-lg',
                  isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
                )}>
                  <Icon className="w-4 h-4" />
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="font-medium text-sm mb-1">{imageCategoryLabels[category]}</h3>
              <p className="text-xs text-muted-foreground">{count} examples</p>
            </motion.button>
          );
        })}
      </div>

      {/* Examples Dialog */}
      <Dialog open={showExamplesDialog} onOpenChange={setShowExamplesDialog}>
        <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {dialogCategory && (
                <>
                  {(() => {
                    const Icon = categoryIcons[dialogCategory];
                    return <Icon className="w-5 h-5" />;
                  })()}
                  {imageCategoryLabels[dialogCategory]} Examples
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          {/* Tabs */}
          <div className="flex gap-2 border-b pb-2">
            <Button
              variant={activeTab === 'examples' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('examples')}
            >
              Examples
            </Button>
            <Button
              variant={activeTab === 'favorites' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('favorites')}
              className="flex items-center gap-1"
            >
              <Heart className="w-3.5 h-3.5" />
              Favorites ({favorites.length})
            </Button>
            <Button
              variant={activeTab === 'custom' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('custom')}
              className="flex items-center gap-1"
            >
              <Star className="w-3.5 h-3.5" />
              My Examples ({customExamples.length})
            </Button>
            <div className="flex-1" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCreateForm(true)}
              className="flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Create
            </Button>
          </div>

          {/* Search and Sort */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search examples..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                </button>
              )}
            </div>
            <Select value={sortOption} onValueChange={(v) => setSortOption(v as SortOption)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="alphabetical">Alphabetical</SelectItem>
                <SelectItem value="popularity">Favorites First</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <ScrollArea className="flex-1 -mx-6 px-6">
            <AnimatePresence mode="wait">
              {activeTab === 'examples' && (
                <motion.div
                  key="examples"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-2 sm:grid-cols-3 gap-4 pb-4"
                >
                  {displayedExamples.map((example) => (
                    <motion.div
                      key={example.id}
                      whileHover={{ scale: 1.02 }}
                      className={cn(
                        "group relative rounded-lg border bg-card overflow-hidden cursor-pointer",
                        selectedExampleId === example.id
                          ? "border-primary ring-2 ring-primary/30"
                          : ""
                      )}
                      onClick={() => handleExampleClick(example)}
                    >
                      <div className="aspect-square relative">
                        <img
                          src={example.thumbnail}
                          alt={example.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        {selectedExampleId === example.id && (
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                              <Check className="w-5 h-5 text-primary-foreground" />
                            </div>
                          </div>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(example.id);
                          }}
                          className={cn(
                            'absolute top-2 right-2 p-1.5 rounded-full transition-all',
                            favorites.includes(example.id)
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-black/50 text-white opacity-0 group-hover:opacity-100'
                          )}
                        >
                          <Heart className={cn('w-3.5 h-3.5', favorites.includes(example.id) && 'fill-current')} />
                        </button>
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <h4 className="font-medium text-white text-sm mb-1">{example.title}</h4>
                          <p className="text-white/80 text-xs line-clamp-1">{example.description}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {displayedExamples.length === 0 && (
                    <div className="col-span-full text-center py-12 text-muted-foreground">
                      No examples found matching "{searchQuery}"
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'favorites' && (
                <motion.div
                  key="favorites"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-2 sm:grid-cols-3 gap-4 pb-4"
                >
                  {filteredFavorites.map((example) => (
                    <motion.div
                      key={example.id}
                      whileHover={{ scale: 1.02 }}
                      className="group relative rounded-lg border bg-card overflow-hidden cursor-pointer"
                      onClick={() => handleExampleClick(example)}
                    >
                      <div className="aspect-square relative">
                        <img
                          src={(example as ImageExample).thumbnail}
                          alt={example.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(example.id);
                          }}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-primary text-primary-foreground"
                        >
                          <Heart className="w-3.5 h-3.5 fill-current" />
                        </button>
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <h4 className="font-medium text-white text-sm mb-1">{example.title}</h4>
                          <p className="text-white/80 text-xs line-clamp-1">{example.description}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {filteredFavorites.length === 0 && (
                    <div className="col-span-full text-center py-12 text-muted-foreground">
                      {searchQuery ? `No favorites matching "${searchQuery}"` : 'No favorites yet. Click the heart icon on any example to add it to your favorites.'}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'custom' && (
                <motion.div
                  key="custom"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4 pb-4"
                >
                  {displayedCustomExamples.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {displayedCustomExamples.map((example) => (
                        <motion.div
                          key={example.id}
                          whileHover={{ scale: 1.02 }}
                          className="group relative rounded-lg border bg-card overflow-hidden cursor-pointer"
                          onClick={() => handleExampleClick(example)}
                        >
                          <div className="aspect-square relative bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                            <Star className="w-12 h-12 text-primary/50" />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteCustomExample(example.id);
                              }}
                              className="absolute top-2 right-2 p-1.5 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/60 to-transparent">
                              <h4 className="font-medium text-white text-sm mb-1">{example.title}</h4>
                              <p className="text-white/80 text-xs line-clamp-1">{example.description}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      {searchQuery ? `No custom examples matching "${searchQuery}"` : 'No custom image examples yet.'}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Preview Modal */}
      <Dialog open={!!previewExample} onOpenChange={() => setPreviewExample(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Example Preview
            </DialogTitle>
          </DialogHeader>

          {previewExample && (
            <div className="space-y-4">
              {'thumbnail' in previewExample && (previewExample as ImageExample).thumbnail && (
                <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                  <img
                    src={(previewExample as ImageExample).thumbnail}
                    alt={previewExample.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div>
                <h3 className="text-xl font-semibold mb-2">{previewExample.title}</h3>
                <p className="text-muted-foreground">{previewExample.description}</p>
              </div>

              {previewExample.tags && previewExample.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {previewExample.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              )}

              {previewExample.prompt && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Prompt</label>
                  <div className="p-3 rounded-lg bg-muted text-sm">
                    {previewExample.prompt}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setPreviewExample(null)}>
                  Cancel
                </Button>
                <Button onClick={handleConfirmSelect} className="gap-2">
                  <Check className="w-4 h-4" />
                  Use This Example
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Custom Example Form */}
      {dialogCategory && (
        <CustomImageExampleForm
          open={showCreateForm}
          onOpenChange={setShowCreateForm}
          category={dialogCategory}
          onSuccess={refreshCustomExamples}
        />
      )}
    </div>
  );
};
