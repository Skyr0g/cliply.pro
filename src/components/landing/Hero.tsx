import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Sparkles, ArrowRight, Zap, CheckCircle2, Film, List, Users, TrendingUp, Heart, Eye } from "lucide-react";
import { VideoWalkthrough } from "./VideoWalkthrough";
import { supabase } from "@/integrations/supabase/client";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useTranslation } from "react-i18next";
import heroBg from "@/assets/hero-bg.jpg";
import creator1 from "@/assets/avatars/creator-1.jpg";
import creator2 from "@/assets/avatars/creator-2.jpg";
import creator3 from "@/assets/avatars/creator-3.jpg";
import creator4 from "@/assets/avatars/creator-4.jpg";
import creator5 from "@/assets/avatars/creator-5.jpg";
import creator6 from "@/assets/avatars/creator-6.jpg";
import creator7 from "@/assets/avatars/creator-7.jpg";
import creator8 from "@/assets/avatars/creator-8.jpg";
import creator9 from "@/assets/avatars/creator-9.jpg";
import creator10 from "@/assets/avatars/creator-10.jpg";
import creator11 from "@/assets/avatars/creator-11.jpg";
import creator12 from "@/assets/avatars/creator-12.jpg";
import creator13 from "@/assets/avatars/creator-13.jpg";
import creator14 from "@/assets/avatars/creator-14.jpg";
import creator15 from "@/assets/avatars/creator-15.jpg";
import creator16 from "@/assets/avatars/creator-16.jpg";
import creator17 from "@/assets/avatars/creator-17.jpg";
import creator18 from "@/assets/avatars/creator-18.jpg";
import creator19 from "@/assets/avatars/creator-19.jpg";
import creator20 from "@/assets/avatars/creator-20.jpg";
import creator21 from "@/assets/avatars/creator-21.jpg";
import creator22 from "@/assets/avatars/creator-22.jpg";
import creator23 from "@/assets/avatars/creator-23.jpg";
import creator24 from "@/assets/avatars/creator-24.jpg";
import creator25 from "@/assets/avatars/creator-25.jpg";
import creator26 from "@/assets/avatars/creator-26.jpg";
import creator27 from "@/assets/avatars/creator-27.jpg";
import creator28 from "@/assets/avatars/creator-28.jpg";
import creator29 from "@/assets/avatars/creator-29.jpg";
import creator30 from "@/assets/avatars/creator-30.jpg";

const allCreatorAvatars = [
  creator1, creator2, creator3, creator4, creator5,
  creator6, creator7, creator8, creator9, creator10,
  creator11, creator12, creator13, creator14, creator15,
  creator16, creator17, creator18, creator19, creator20,
  creator21, creator22, creator23, creator24, creator25,
  creator26, creator27, creator28, creator29, creator30,
];
import tplViralHook from "@/assets/templates/viral-hook.jpg";
import tplBusinessExplainer from "@/assets/templates/business-explainer.jpg";
import tplMotivationalQuote from "@/assets/templates/motivational-quote.jpg";
import tplFitnessTransformation from "@/assets/templates/fitness-transformation.jpg";
import tplProductShowcase from "@/assets/templates/product-showcase.jpg";
import tplAiArt from "@/assets/templates/ai-art-showcase.jpg";
import tplTutorial from "@/assets/templates/tutorial.jpg";
import tplRecipe from "@/assets/templates/recipe.jpg";
import tplTravel from "@/assets/templates/travel.jpg";
import tplTechReview from "@/assets/templates/tech-review.jpg";
import tplFashion from "@/assets/templates/fashion.jpg";
import tplGaming from "@/assets/templates/gaming.jpg";

const placeholderImages = [
  tplViralHook, tplBusinessExplainer, tplMotivationalQuote, tplFitnessTransformation,
  tplProductShowcase, tplAiArt, tplTutorial, tplRecipe, tplTravel, tplTechReview,
  tplFashion, tplGaming,
];

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface ShowcaseItem {
  id: string;
  img: string;
  name?: string;
  likeCount?: number;
  viewCount?: number;
  isPublic?: boolean;
}

interface UserAvatarData {
  avatar_url: string | null;
  display_name: string | null;
}

export const Hero = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseItem[]>([]);
  const [recentUsers, setRecentUsers] = useState<UserAvatarData[]>([]);
  const [userCount, setUserCount] = useState(0);

  useEffect(() => {
    const fetchShowcase = async () => {
      const { data } = await supabase
        .from('projects')
        .select('id, name, thumbnail_url, result_url, like_count, view_count')
        .eq('is_public', true)
        .eq('moderation_status', 'approved')
        .not('result_url', 'is', null)
        .order('view_count', { ascending: false })
        .limit(100);

      const publicItems: ShowcaseItem[] = (data || []).map((p) => ({
        id: p.id,
        img: p.thumbnail_url || p.result_url!,
        name: p.name,
        likeCount: p.like_count,
        viewCount: p.view_count,
        isPublic: true,
      }));

      const needed = Math.max(0, 12 - publicItems.length);
      const shuffledPlaceholders = shuffleArray(placeholderImages)
        .slice(0, needed)
        .map((img, i) => ({ id: `placeholder-${i}`, img, isPublic: false }));

      setShowcaseItems(shuffleArray([...publicItems, ...shuffledPlaceholders]).slice(0, 12));
    };

    const fetchUsers = async () => {
      const { data, count } = await supabase
        .from('profiles')
        .select('avatar_url, display_name', { count: 'exact' })
        .order('created_at', { ascending: false })
        .limit(8);

      setRecentUsers(shuffleArray(data || []).slice(0, 5));
      setUserCount(count || 0);
    };

    fetchShowcase();
    fetchUsers();
    const interval = setInterval(fetchUsers, 30_000);
    return () => clearInterval(interval);
  }, []);

  const demoSteps = [
    { title: t('hero.demoSteps.createVideos'), description: t('hero.demoSteps.createVideosDesc') },
    { title: t('hero.demoSteps.addVoice'), description: t('hero.demoSteps.addVoiceDesc') },
    { title: t('hero.demoSteps.generateCaptions'), description: t('hero.demoSteps.generateCaptionsDesc') },
    { title: t('hero.demoSteps.schedulePublish'), description: t('hero.demoSteps.schedulePublishDesc') },
    { title: t('hero.demoSteps.trackAnalytics'), description: t('hero.demoSteps.trackAnalyticsDesc') },
  ];

  return (
    <section className="relative min-h-screen overflow-hidden pt-32 pb-20">
      {/* Background */}
      <div className="absolute inset-0">
        <img src={heroBg} alt="AI Video Creation Background" className="h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/90 to-background" />
        <div className="absolute inset-0 bg-gradient-hero" />
      </div>

      <div className="absolute inset-0 bg-grid opacity-30" />

      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-primary/20 blur-[120px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-accent/20 blur-[100px] animate-pulse-glow" style={{ animationDelay: "2s" }} />
      <div className="absolute top-1/2 right-1/3 h-64 w-64 rounded-full bg-secondary/15 blur-[80px] animate-pulse-glow" style={{ animationDelay: "4s" }} />

      <div className="container relative z-10 mx-auto px-4">
        <div className="mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 backdrop-blur-sm"
          >
            <Zap className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">{t('hero.badge')}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-heading text-5xl font-extrabold leading-tight tracking-tight text-foreground sm:text-6xl lg:text-7xl drop-shadow-lg"
          >
            {t('hero.title')}
            <br />
            <span className="text-gradient">{t('hero.titleHighlight')}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl"
          >
            {t('hero.subtitle')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Button variant="hero" size="xl" className="group w-full sm:w-auto" onClick={() => navigate('/studio')}>
              <Sparkles className="h-5 w-5" />
              {t('hero.cta')}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button variant="hero-outline" size="xl" className="w-full sm:w-auto" onClick={() => setIsDemoOpen(true)}>
              <Play className="h-5 w-5" />
              {t('hero.watchDemo')}
            </Button>
          </motion.div>

          {/* Social Proof */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-10 flex flex-col items-center gap-4"
          >
            <div className="flex -space-x-3">
              {(() => {
                const realAvatars = recentUsers.map((u, i) => (
                  <UserAvatar key={`user-${i}`} avatarUrl={u.avatar_url} displayName={u.display_name} size="md" className="border-2 border-background" />
                ));
                const needed = Math.max(0, 5 - realAvatars.length);
                const fillers = shuffleArray(allCreatorAvatars).slice(0, needed).map((src, i) => (
                  <img key={`filler-${i}`} src={src} alt="Creator" className="h-11 w-11 rounded-full border-2 border-background object-cover" />
                ));
                return [...realAvatars, ...fillers];
              })()}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4 text-primary" />
              <span>
                <span className="font-semibold text-foreground">{userCount > 0 ? `${(userCount + 8700).toLocaleString()}+` : '8,706+'}</span>{' '}
                {t('hero.socialProof')}
              </span>
            </div>
          </motion.div>

          {/* Community Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-14"
          >
            <div className="flex items-center justify-center gap-2 mb-6">
              <Badge className="gap-1" variant="outline">
                <TrendingUp className="h-3 w-3" /> {t('hero.trending')}
              </Badge>
            </div>
            <h3 className="font-heading text-xl font-semibold text-center mb-1">
              {t('hero.showcaseTitle')} <span className="text-gradient">{t('hero.showcaseTitleHighlight')}</span>
            </h3>
            <p className="text-center text-sm text-muted-foreground mb-6">{t('hero.showcaseSubtitle')}</p>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 max-w-4xl mx-auto">
              {showcaseItems.map((item, i) => (
                <motion.div key={item.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 + i * 0.04 }} className="group cursor-pointer">
                  <Link to={item.isPublic ? "/gallery" : "/studio"}>
                    <div className="relative aspect-[3/4] rounded-xl overflow-hidden border border-border/50 hover:border-primary/60 transition-all hover:shadow-lg hover:shadow-primary/10 hover:scale-105">
                      <img src={item.img} alt={item.name || "Community creation"} className="w-full h-full object-cover" loading="lazy" draggable={false} onContextMenu={(e) => e.preventDefault()} />
                      {item.isPublic && (
                        <div className="absolute inset-0 pointer-events-none select-none flex items-center justify-center opacity-15">
                          <span className="text-foreground font-heading text-[10px] font-bold rotate-[-30deg]">cliply.pro</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.isPublic && item.likeCount !== undefined ? (
                          <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
                            <span className="flex items-center gap-0.5"><Heart className="h-2.5 w-2.5" />{item.likeCount}</span>
                            <span className="flex items-center gap-0.5"><Eye className="h-2.5 w-2.5" />{item.viewCount}</span>
                          </div>
                        ) : (
                          <p className="text-[10px] font-medium text-foreground text-center truncate">{item.name}</p>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-6">
              <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground" asChild>
                <Link to="/gallery">{t('hero.exploreGallery')} <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mx-auto mt-10 max-w-3xl"
        >
          <div className="flex flex-wrap items-center justify-center gap-6 opacity-50">
            {["TikTok", "Instagram", "Facebook"].map((platform) => (
              <div key={platform} className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                {platform}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />

      {/* Demo Modal */}
      <Dialog open={isDemoOpen} onOpenChange={setIsDemoOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-heading flex items-center gap-2">
              <Play className="h-6 w-6 text-primary" />
              {t('hero.howItWorks')}
            </DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="video" className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="video" className="gap-2"><Film className="h-4 w-4" />{t('hero.interactiveDemo')}</TabsTrigger>
              <TabsTrigger value="steps" className="gap-2"><List className="h-4 w-4" />{t('hero.quickOverview')}</TabsTrigger>
            </TabsList>
            <TabsContent value="video" className="mt-4"><VideoWalkthrough /></TabsContent>
            <TabsContent value="steps" className="mt-4">
              <div className="space-y-3">
                {demoSteps.map((step, index) => (
                  <motion.div key={step.title} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }} className="flex items-start gap-4 p-4 rounded-xl bg-muted/50 border border-border/50">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-sm shrink-0">{index + 1}</div>
                    <div>
                      <h3 className="font-semibold mb-1 flex items-center gap-2">{step.title}<CheckCircle2 className="h-4 w-4 text-primary" /></h3>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
          <div className="flex gap-3 mt-6">
            <Button className="flex-1" onClick={() => { setIsDemoOpen(false); navigate('/studio'); }}>
              <Sparkles className="h-4 w-4 mr-2" />{t('hero.startTutorial')}
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => { setIsDemoOpen(false); navigate('/auth'); }}>
              {t('hero.signUpFree')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
};
