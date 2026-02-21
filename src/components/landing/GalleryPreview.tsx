import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, TrendingUp, Heart, Eye, Layout, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useTemplates, type Template } from '@/hooks/useTemplates';

export const GalleryPreview = () => {
  const [trendingProjects, setTrendingProjects] = useState<any[]>([]);
  const [featuredTemplates, setFeaturedTemplates] = useState<Template[]>([]);
  const { getFeatured } = useTemplates();

  useEffect(() => {
    // Fetch trending public projects
    const fetchTrending = async () => {
      const { data } = await supabase
        .from('projects')
        .select('id, name, thumbnail_url, result_url, content_type, like_count, view_count, author_name')
        .eq('is_public', true)
        .eq('moderation_status', 'approved')
        .not('result_url', 'is', null)
        .order('view_count', { ascending: false })
        .limit(4);
      setTrendingProjects(data || []);
    };

    const fetchFeatured = async () => {
      const templates = await getFeatured();
      setFeaturedTemplates(templates);
    };

    fetchTrending();
    fetchFeatured();
  }, []);

  const hasContent = trendingProjects.length > 0 || featuredTemplates.length > 0;

  if (!hasContent) return null;

  return (
    <section className="py-20 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <Badge className="mb-4 gap-1" variant="outline">
            <TrendingUp className="h-3 w-3" /> Trending Now
          </Badge>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold">
            Community <span className="text-gradient">Showcase</span>
          </h2>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
            Discover what creators are building with cliply.pro
          </p>
        </motion.div>

        {/* Trending Projects */}
        {trendingProjects.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading text-xl font-semibold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" /> Trending Projects
              </h3>
              <Button variant="ghost" size="sm" className="gap-1" asChild>
                <Link to="/gallery">
                  View All <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {trendingProjects.map((project, i) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Link to="/gallery" className="block group">
                    <div className="relative aspect-[9/16] rounded-2xl overflow-hidden bg-muted border border-border/50 hover:border-primary/50 transition-all">
                      {(project.thumbnail_url || project.result_url) ? (
                        <img
                          src={project.thumbnail_url || project.result_url}
                          alt={project.name}
                          className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          loading="lazy"
                          draggable={false}
                          onContextMenu={(e) => e.preventDefault()}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10" />
                      )}

                      <div className="absolute inset-0 pointer-events-none select-none flex items-center justify-center opacity-15">
                        <span className="text-foreground font-heading text-lg font-bold rotate-[-30deg]">cliply.pro</span>
                      </div>

                      <div className="absolute bottom-0 left-0 right-0 p-2.5 bg-gradient-to-t from-background/90 to-transparent">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-0.5"><Heart className="h-3 w-3" />{project.like_count}</span>
                          <span className="flex items-center gap-0.5"><Eye className="h-3 w-3" />{project.view_count}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Featured Templates */}
        {featuredTemplates.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading text-xl font-semibold flex items-center gap-2">
                <Layout className="h-5 w-5 text-primary" /> Featured Templates
              </h3>
              <Button variant="ghost" size="sm" className="gap-1" asChild>
                <Link to="/gallery?tab=templates">
                  Browse All <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {featuredTemplates.map((template, i) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link to={`/studio?template=${template.id}`} className="block group">
                    <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-muted border border-border/50 hover:border-primary/50 transition-all">
                      {template.thumbnail_url ? (
                        <img src={template.thumbnail_url} alt={template.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" loading="lazy" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                          <Layout className="h-8 w-8 text-primary/40" />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Badge className="gap-1"><Sparkles className="h-3 w-3" /> Use</Badge>
                      </div>
                    </div>
                    <p className="text-xs font-medium mt-1.5 truncate">{template.name}</p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="text-center mt-12">
          <Button variant="hero-outline" size="lg" className="gap-2" asChild>
            <Link to="/gallery">
              Explore Gallery <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};
