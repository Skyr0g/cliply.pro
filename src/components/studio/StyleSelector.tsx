import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { Palette, Camera, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

interface Style {
  id: string;
  name: string;
  description: string | null;
  prompt_modifier: string;
  category: string;
  is_predefined: boolean;
}

interface StyleSelectorProps {
  selectedStyleId: string | null;
  onSelect: (style: Style | null) => void;
}

export const StyleSelector = ({ selectedStyleId, onSelect }: StyleSelectorProps) => {
  const { t } = useTranslation();
  const [styles, setStyles] = useState<Style[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<'all' | 'artistic' | 'photographic' | 'custom'>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newStyle, setNewStyle] = useState({ name: '', description: '', promptModifier: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadStyles();
  }, []);

  const loadStyles = async () => {
    try {
      const { data, error } = await supabase
        .from('styles')
        .select('*')
        .order('is_predefined', { ascending: false })
        .order('name');

      if (error) throw error;
      setStyles(data || []);
    } catch (error) {
      console.error('Error loading styles:', error);
    } finally {
      setLoading(false);
    }
  };

  const createStyle = async () => {
    if (!newStyle.name.trim() || !newStyle.promptModifier.trim()) {
      toast.error('Name and modifier are required');
      return;
    }

    setCreating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('styles')
        .insert({
          user_id: user.id,
          name: newStyle.name,
          description: newStyle.description || null,
          prompt_modifier: newStyle.promptModifier,
          category: 'custom',
          is_predefined: false,
        })
        .select()
        .single();

      if (error) throw error;

      setStyles([...styles, data]);
      setNewStyle({ name: '', description: '', promptModifier: '' });
      setIsCreateOpen(false);
      toast.success('Style created');
    } catch (error) {
      console.error('Error creating style:', error);
      toast.error('Failed to create style');
    } finally {
      setCreating(false);
    }
  };

  const filteredStyles = styles.filter(style => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'custom') return !style.is_predefined;
    return style.category === activeCategory;
  });

  const selectedStyle = styles.find(s => s.id === selectedStyleId);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'artistic':
        return <Palette className="w-4 h-4" />;
      case 'photographic':
        return <Camera className="w-4 h-4" />;
      default:
        return <Plus className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="h-6 w-24 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-2 gap-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-20 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { key: 'all', label: t('styleSelector.all') },
          { key: 'artistic', label: t('styleSelector.artistic') },
          { key: 'photographic', label: t('styleSelector.photographic') },
          { key: 'custom', label: t('styleSelector.custom') },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveCategory(tab.key as any)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors',
              activeCategory === tab.key
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Styles grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pr-2">
        {/* No style option */}
        <button
          onClick={() => onSelect(null)}
          className={cn(
            'p-4 rounded-xl border-2 text-left transition-all',
            !selectedStyleId
              ? 'border-primary bg-primary/10'
              : 'border-border hover:border-primary/50 bg-card/50'
          )}
        >
          <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center mb-2">
            <span className="text-lg">✨</span>
          </div>
          <p className="font-medium text-sm">{t('styleSelector.noStyle')}</p>
          <p className="text-xs text-muted-foreground">{t('styleSelector.usePromptOnly')}</p>
        </button>

        {filteredStyles.map(style => (
          <button
            key={style.id}
            onClick={() => onSelect(style)}
            className={cn(
              'p-4 rounded-xl border-2 text-left transition-all',
              selectedStyleId === style.id
                ? 'border-primary bg-primary/10'
                : 'border-border hover:border-primary/50 bg-card/50'
            )}
          >
            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center mb-2">
              {getCategoryIcon(style.category)}
            </div>
            <p className="font-medium text-sm truncate">{style.name}</p>
            <p className="text-xs text-muted-foreground truncate">{style.description}</p>
          </button>
        ))}

        {/* Create new style button */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <button className="p-4 rounded-xl border-2 border-dashed border-border hover:border-primary/50 text-left transition-all flex flex-col items-center justify-center">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                <Plus className="w-5 h-5 text-primary" />
              </div>
              <p className="font-medium text-sm">{t('styleSelector.newStyle')}</p>
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('styleSelector.createCustomStyle')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-2 block">{t('styleSelector.name')}</label>
                <Input
                  value={newStyle.name}
                  onChange={e => setNewStyle({ ...newStyle, name: e.target.value })}
                  placeholder={t('styleSelector.namePlaceholder')}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">{t('styleSelector.description')}</label>
                <Input
                  value={newStyle.description}
                  onChange={e => setNewStyle({ ...newStyle, description: e.target.value })}
                  placeholder={t('styleSelector.descriptionPlaceholder')}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">{t('styleSelector.promptModifier')}</label>
                <Textarea
                  value={newStyle.promptModifier}
                  onChange={e => setNewStyle({ ...newStyle, promptModifier: e.target.value })}
                  placeholder={t('styleSelector.promptModifierPlaceholder')}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {t('styleSelector.promptModifierHint')}
                </p>
              </div>
              <Button
                onClick={createStyle}
                disabled={creating}
                className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
              >
                {creating ? t('styleSelector.creating') : t('styleSelector.createStyle')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Selected style info */}
      {selectedStyle && (
        <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
          <p className="text-sm">
            <span className="text-muted-foreground">{t('styleSelector.selectedStyle')}:</span>{' '}
            <span className="font-medium">{selectedStyle.name}</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1 truncate">
            + {selectedStyle.prompt_modifier}
          </p>
        </div>
      )}
    </div>
  );
};
