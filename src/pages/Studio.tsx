import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { Play, Wand2, FolderOpen, Share2, Calendar, BookOpen } from 'lucide-react';
import { StudioCreator } from '@/components/studio/StudioCreator';
import { ProjectLibrary } from '@/components/studio/ProjectLibrary';
import { CreditsDisplay } from '@/components/studio/CreditsDisplay';
import { UserMenu } from '@/components/studio/UserMenu';
import { SocialDashboard } from '@/components/social/SocialDashboard';
import { ScheduledPosts } from '@/components/social/ScheduledPosts';
import { QueueManager } from '@/components/social/QueueManager';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { SEOHead } from '@/components/SEOHead';

type Tab = 'create' | 'my-projects' | 'library' | 'schedule' | 'social';

const Studio = () => {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<Tab>('create');
  const initialMode = searchParams.get('mode') === 'image' ? 'image' : 'video';

  // URL parameter handling useEffect
  useEffect(() => {
    const tab = searchParams.get('tab');
    const connected = searchParams.get('connected');
    const error = searchParams.get('error');

    if (window.opener && (connected || error)) {
      window.close();
      return;
    }

    if (tab === 'social') {
      setActiveTab('social');
    } else if (tab === 'schedule') {
      setActiveTab('schedule');
    }

    if (connected) {
      toast.success(`Connected ${connected}!`);
      setSearchParams({});
    }

    if (error) {
      toast.error(decodeURIComponent(error));
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <SEOHead
        title="Studio"
        description="Create AI-powered short videos: generate scripts, voiceovers, captions and publish to TikTok, Instagram and YouTube Shorts."
        canonical="https://cliply.pro/studio"
        noindex
      />
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent to-secondary">
              <Play className="h-4 w-4 fill-primary-foreground text-primary-foreground" />
            </div>
            <span className="font-heading text-xl font-bold">
              cliply<span className="text-primary">.pro</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <CreditsDisplay />
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-border/50 bg-background/50">
        <div className="container mx-auto px-4">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('create')}
              className={cn(
                'px-6 py-4 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors',
                activeTab === 'create'
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <Wand2 className="w-4 h-4" />
              {t('studio.create')}
            </button>
            <button
              onClick={() => setActiveTab('my-projects')}
              className={cn(
                'px-6 py-4 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors',
                activeTab === 'my-projects'
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <FolderOpen className="w-4 h-4" />
              My Projects
            </button>
            <button
              onClick={() => setActiveTab('library')}
              className={cn(
                'px-6 py-4 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors',
                activeTab === 'library'
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <BookOpen className="w-4 h-4" />
              Library
            </button>
            <button
              onClick={() => setActiveTab('schedule')}
              className={cn(
                'px-6 py-4 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors',
                activeTab === 'schedule'
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <Calendar className="w-4 h-4" />
              {t('studio.schedule')}
            </button>
            <button
              onClick={() => setActiveTab('social')}
              className={cn(
                'px-6 py-4 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors',
                activeTab === 'social'
                  ? 'border-primary text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <Share2 className="w-4 h-4" />
              {t('studio.social')}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile welcome banner */}
      {activeTab === 'create' && (
        <div className="sm:hidden px-4 py-4 border-b border-border/30 bg-background/60">
          <h2 className="text-lg font-heading font-bold">{t('studio.welcomeTitle')}</h2>
          <p className="text-sm text-muted-foreground">{t('studio.welcomeSubtitle')}</p>
        </div>
      )}

      {/* Main content */}
      <main className="max-w-[1600px] mx-auto px-4 py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'create' && (
            <StudioCreator initialContentType={initialMode} onGenerationStarted={() => setActiveTab('my-projects')} />
          )}
          {activeTab === 'my-projects' && <ProjectLibrary view="my-projects" />}
          {activeTab === 'library' && <ProjectLibrary view="library" />}
          {activeTab === 'schedule' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">{t('studio.scheduleTitle')}</h2>
                <p className="text-muted-foreground">{t('studio.scheduleSubtitle')}</p>
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <ScheduledPosts />
                <QueueManager />
              </div>
            </div>
          )}
          {activeTab === 'social' && <SocialDashboard />}
        </motion.div>
      </main>
    </div>
    </>
  );
};

export default Studio;
