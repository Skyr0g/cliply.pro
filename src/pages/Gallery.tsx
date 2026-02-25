import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, Sparkles, Image, Film, Layout, Globe, Bookmark, TrendingUp, Clock, Heart } from 'lucide-react';
import { MediaLibrary } from '@/components/gallery/MediaLibrary';
import { TemplateGallery } from '@/components/gallery/TemplateGallery';
import { PublicGalleryGrid } from '@/components/gallery/PublicGalleryGrid';
import { usePublicGallery } from '@/hooks/usePublicGallery';
import { useAuth } from '@/contexts/AuthContext';
import { SEOHead } from '@/components/SEOHead';

const Gallery = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    projects, isLoading, savedProjects,
    fetchPublicProjects, toggleLike, toggleSave,
    reportProject, fetchSavedProjects,
  } = usePublicGallery();

  const [activeTab, setActiveTab] = useState('gallery');
  const [gallerySort, setGallerySort] = useState<'trending' | 'latest' | 'popular'>('trending');

  useEffect(() => {
    if (activeTab === 'gallery') {
      fetchPublicProjects(gallerySort);
    } else if (activeTab === 'saved' && user) {
      fetchSavedProjects();
    }
  }, [activeTab, gallerySort]);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Gallery - Explore AI-Generated Content"
        description="Browse and discover AI-generated videos and images created by the cliply.pro community. Find inspiration for your next viral content."
        canonical="https://cliply.pro/gallery"
      />
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent to-secondary">
                <Play className="h-4 w-4 fill-primary-foreground text-primary-foreground" />
              </div>
              <span className="font-heading text-lg font-bold text-foreground">
                cliply<span className="text-primary">.pro</span>
              </span>
            </Link>
            <div className="h-6 w-px bg-border" />
            <span className="text-sm text-muted-foreground font-medium">{t('gallery.explore')}</span>
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <Button variant="glow" size="sm" className="gap-2" asChild>
                <Link to="/studio">
                  <Sparkles className="h-4 w-4" />
                  {t('nav.studio')}
                </Link>
              </Button>
            ) : (
              <Button size="sm" asChild>
                <Link to="/auth">{t('nav.signIn')}</Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-50" />
        <div className="container relative mx-auto px-4 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-heading text-4xl sm:text-5xl font-bold"
          >
            {t('gallery.title')} <span className="text-gradient">{t('gallery.titleHighlight')}</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-muted-foreground text-lg max-w-xl mx-auto"
          >
            {t('gallery.subtitle')}
          </motion.p>
        </div>
      </section>

      {/* Content */}
      <div className="container mx-auto px-4 pb-20">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-lg mx-auto grid-cols-4">
            <TabsTrigger value="gallery" className="gap-1.5">
              <Globe className="h-4 w-4" /> {t('gallery.galleryTab')}
            </TabsTrigger>
            <TabsTrigger value="templates" className="gap-1.5">
              <Layout className="h-4 w-4" /> {t('gallery.templates')}
            </TabsTrigger>
            <TabsTrigger value="media" className="gap-1.5">
              <Image className="h-4 w-4" /> {t('gallery.media')}
            </TabsTrigger>
            {user && (
              <TabsTrigger value="saved" className="gap-1.5">
                <Bookmark className="h-4 w-4" /> {t('gallery.saved')}
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="gallery" className="space-y-4">
            <div className="flex gap-2">
              <Button variant={gallerySort === 'trending' ? 'default' : 'outline'} size="sm" onClick={() => setGallerySort('trending')} className="gap-1">
                <TrendingUp className="h-3.5 w-3.5" /> {t('gallery.trending')}
              </Button>
              <Button variant={gallerySort === 'latest' ? 'default' : 'outline'} size="sm" onClick={() => setGallerySort('latest')} className="gap-1">
                <Clock className="h-3.5 w-3.5" /> {t('gallery.latest')}
              </Button>
              <Button variant={gallerySort === 'popular' ? 'default' : 'outline'} size="sm" onClick={() => setGallerySort('popular')} className="gap-1">
                <Heart className="h-3.5 w-3.5" /> {t('gallery.mostLiked')}
              </Button>
            </div>

            <PublicGalleryGrid
              projects={projects}
              isLoading={isLoading}
              onLike={toggleLike}
              onSave={toggleSave}
              onReport={reportProject}
            />
          </TabsContent>

          <TabsContent value="templates">
            <TemplateGallery />
          </TabsContent>

          <TabsContent value="media">
            <MediaLibrary />
          </TabsContent>

          {user && (
            <TabsContent value="saved">
              <PublicGalleryGrid
                projects={savedProjects}
                isLoading={false}
                onLike={toggleLike}
                onSave={toggleSave}
                onReport={reportProject}
              />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
};

export default Gallery;
