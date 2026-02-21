import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Image, Film, Download, ExternalLink } from 'lucide-react';
import { useMediaLibrary, type MediaFilters } from '@/hooks/useMediaLibrary';
import { toast } from 'sonner';

interface MediaLibraryProps {
  onSelect?: (asset: any) => void;
  compact?: boolean;
}

const ORIENTATIONS = [
  { value: 'portrait', label: '9:16' },
  { value: 'landscape', label: '16:9' },
  { value: 'square', label: '1:1' },
];

export const MediaLibrary = ({ onSelect, compact = false }: MediaLibraryProps) => {
  const { assets, isLoading, searchMedia, trackUsage, CATEGORIES } = useMediaLibrary();
  const [filters, setFilters] = useState<MediaFilters>({
    query: '',
    type: 'image',
    orientation: 'portrait',
    category: 'all',
  });
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    searchMedia(filters);
  }, [filters.type, filters.orientation, filters.category]);

  const handleSearch = () => {
    setFilters(f => ({ ...f, query: searchInput }));
    searchMedia({ ...filters, query: searchInput });
  };

  const handleSelect = (asset: any) => {
    trackUsage(asset, 'editor');
    if (onSelect) {
      onSelect(asset);
    } else {
      window.open(asset.url, '_blank');
    }
    toast.success('Asset selected');
  };

  return (
    <div className={compact ? '' : 'space-y-6'}>
      {/* Search */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search media..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="pl-10"
          />
        </div>
        <Button onClick={handleSearch} size="sm">Search</Button>
      </div>

      {/* Type filter */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={filters.type === 'image' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilters(f => ({ ...f, type: 'image' }))}
        >
          <Image className="h-3.5 w-3.5 mr-1" /> Images
        </Button>
        <Button
          variant={filters.type === 'video' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilters(f => ({ ...f, type: 'video' }))}
        >
          <Film className="h-3.5 w-3.5 mr-1" /> Videos
        </Button>

        <div className="h-6 w-px bg-border mx-1" />

        {ORIENTATIONS.map(o => (
          <Button
            key={o.value}
            variant={filters.orientation === o.value ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setFilters(f => ({ ...f, orientation: o.value as any }))}
          >
            {o.label}
          </Button>
        ))}
      </div>

      {/* Categories */}
      <div className="flex gap-1.5 flex-wrap">
        <Badge
          variant={filters.category === 'all' ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => setFilters(f => ({ ...f, category: 'all' }))}
        >
          All
        </Badge>
        {CATEGORIES.map(cat => (
          <Badge
            key={cat}
            variant={filters.category === cat ? 'default' : 'outline'}
            className="cursor-pointer capitalize"
            onClick={() => setFilters(f => ({ ...f, category: cat }))}
          >
            {cat}
          </Badge>
        ))}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[9/16] rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {assets.map((asset, i) => (
            <motion.div
              key={asset.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="group relative aspect-[9/16] rounded-xl overflow-hidden bg-muted cursor-pointer border border-border/50 hover:border-primary/50 transition-all"
              onClick={() => handleSelect(asset)}
              draggable
              onDragStart={(e: any) => {
                e.dataTransfer?.setData('application/json', JSON.stringify(asset));
              }}
            >
              <img
                src={asset.thumbnail}
                alt="Media asset"
                className="w-full h-full object-cover transition-transform group-hover:scale-105"
                loading="lazy"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-2 left-2 right-2 flex gap-1">
                  <Badge variant="secondary" className="text-xs">
                    {asset.type === 'video' ? `${asset.duration}s` : 'Image'}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {asset.width}×{asset.height}
                  </Badge>
                </div>
              </div>

              {asset.type === 'video' && (
                <div className="absolute top-2 right-2">
                  <Film className="h-4 w-4 text-primary drop-shadow-lg" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {!isLoading && assets.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Image className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No results found. Try a different search or category.</p>
        </div>
      )}
    </div>
  );
};
