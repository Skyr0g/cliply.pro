import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sparkles, LogOut, Wand2, FolderOpen, Share2, Calendar } from 'lucide-react';
import { StudioCreator } from '@/components/studio/StudioCreator';
import { ProjectLibrary } from '@/components/studio/ProjectLibrary';
import { CreditsDisplay } from '@/components/studio/CreditsDisplay';
import { SocialDashboard } from '@/components/social/SocialDashboard';
import { ScheduledPosts } from '@/components/social/ScheduledPosts';
import { QueueManager } from '@/components/social/QueueManager';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

type Tab = 'create' | 'library' | 'schedule' | 'social';

const Studio = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<Tab>('create');
  const initialMode = searchParams.get('mode') === 'image' ? 'image' : 'video';

  // Handle URL parameters for OAuth callbacks
  useEffect(() => {
    const tab = searchParams.get('tab');
    const connected = searchParams.get('connected');
    const error = searchParams.get('error');

    // If we're in a popup window (OAuth callback), just close it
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
      toast.success(`Połączono konto ${connected}!`);
      // Clear URL params
      setSearchParams({});
    }

    if (error) {
      toast.error(decodeURIComponent(error));
      // Clear URL params
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-xl font-heading font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              cliply.pro
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <CreditsDisplay />
            <span className="text-sm text-muted-foreground hidden sm:block">
              {user.email}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </Button>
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
              Create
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
              <FolderOpen className="w-4 h-4" />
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
              Schedule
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
              Social
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="max-w-[1600px] mx-auto px-4 py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'create' && (
            <StudioCreator initialContentType={initialMode} onGenerationStarted={() => setActiveTab('library')} />
          )}
          {activeTab === 'library' && <ProjectLibrary />}
          {activeTab === 'schedule' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Schedule</h2>
                <p className="text-muted-foreground">
                  Manage your scheduled posts and publishing queues
                </p>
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
  );
};

export default Studio;
