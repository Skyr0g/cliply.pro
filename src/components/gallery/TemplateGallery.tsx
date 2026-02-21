import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Crown, Zap, Layout, Film, Image } from 'lucide-react';
import { useTemplates, type Template, type TemplateFilters } from '@/hooks/useTemplates';

const CATEGORIES = ['all', 'business', 'education', 'entertainment', 'lifestyle', 'tech', 'motivation', 'fitness'];
const FORMATS = ['all', '9:16', '1:1', '16:9'];
const STYLES = ['all', 'cinematic', 'minimal', 'bold', 'cartoon', 'realistic'];

export const TemplateGallery = () => {
  const navigate = useNavigate();
  const { templates, isLoading, fetchTemplates } = useTemplates();
  const [filters, setFilters] = useState<Partial<TemplateFilters>>({
    category: 'all',
    format: 'all',
    style: 'all',
  });

  useEffect(() => {
    fetchTemplates(filters);
  }, [filters, fetchTemplates]);

  const useTemplate = (template: Template) => {
    // Navigate to studio with template pre-loaded
    navigate(`/studio?template=${template.id}`);
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="space-y-3">
        {/* Category */}
        <div className="flex gap-1.5 flex-wrap">
          {CATEGORIES.map(cat => (
            <Badge
              key={cat}
              variant={filters.category === cat ? 'default' : 'outline'}
              className="cursor-pointer capitalize"
              onClick={() => setFilters(f => ({ ...f, category: cat }))}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </Badge>
          ))}
        </div>

        {/* Format + Style */}
        <div className="flex gap-2 flex-wrap">
          {FORMATS.map(f => (
            <Button
              key={f}
              variant={filters.format === f ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setFilters(prev => ({ ...prev, format: f }))}
            >
              {f === 'all' ? 'All Formats' : f}
            </Button>
          ))}
          <div className="h-6 w-px bg-border mx-1 self-center" />
          {STYLES.map(s => (
            <Button
              key={s}
              variant={filters.style === s ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setFilters(prev => ({ ...prev, style: s }))}
              className="capitalize"
            >
              {s === 'all' ? 'All Styles' : s}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] rounded-2xl" />
          ))}
        </div>
      ) : templates.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Layout className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium">No templates found</p>
          <p className="text-sm mt-1">Try different filters or check back soon for new templates.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((template, i) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="group overflow-hidden border-border/50 hover:border-primary/50 transition-all cursor-pointer bg-card/50">
                {/* Thumbnail */}
                <div className="relative aspect-[3/4] bg-muted overflow-hidden">
                  {template.thumbnail_url ? (
                    <img
                      src={template.thumbnail_url}
                      alt={template.name}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
                      <Layout className="h-12 w-12 text-primary/40" />
                    </div>
                  )}

                  {/* Premium badge */}
                  {template.is_premium && (
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-yellow-600/90 text-yellow-50 gap-1">
                        <Crown className="h-3 w-3" /> Premium
                      </Badge>
                    </div>
                  )}

                  {/* Featured badge */}
                  {template.is_featured && !template.is_premium && (
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-primary/90 gap-1">
                        <Zap className="h-3 w-3" /> Featured
                      </Badge>
                    </div>
                  )}

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button onClick={() => useTemplate(template)} className="gap-2">
                      <Sparkles className="h-4 w-4" />
                      Use Template
                    </Button>
                  </div>
                </div>

                <CardContent className="p-4">
                  <h3 className="font-semibold text-sm truncate">{template.name}</h3>
                  {template.description && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{template.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-3">
                    <Badge variant="outline" className="text-xs capitalize">{template.category}</Badge>
                    <Badge variant="outline" className="text-xs">{template.format}</Badge>
                    {template.content_type === 'video' ? (
                      <Film className="h-3 w-3 text-muted-foreground" />
                    ) : (
                      <Image className="h-3 w-3 text-muted-foreground" />
                    )}
                    <span className="text-xs text-muted-foreground ml-auto">{template.usage_count} uses</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
