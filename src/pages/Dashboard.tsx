import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Sparkles, LogOut, Video, Clock, Plus, Image as ImageIcon, Play, History, CreditCard, Share2, X, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { CreditsDisplay } from "@/components/studio/CreditsDisplay";
import { CreditPackages } from "@/components/credits/CreditPackages";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Project {
  id: string;
  name: string;
  content_type: "image" | "video";
  result_url: string | null;
  thumbnail_url: string | null;
  created_at: string;
}
const Dashboard = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [previewProject, setPreviewProject] = useState<Project | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const loadRecentProjects = async () => {
      if (!user) return;
      
      const { data, error } = await supabase
        .from("projects")
        .select("id, name, content_type, result_url, thumbnail_url, created_at")
        .eq("status", "completed")
        .order("created_at", { ascending: false })
        .limit(6);
      
      if (!error && data) {
        setRecentProjects(data);
      }
      setProjectsLoading(false);
    };

    if (user) {
      loadRecentProjects();
    }
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleDownloadProject = async (project: Project) => {
    if (!project.result_url) return;
    const ext = project.content_type === 'video' ? 'mp4' : 'png';
    const filename = `cliply-${project.name}.${ext}`;
    try {
      const response = await fetch(project.result_url);
      const blob = await response.blob();
      // Use Web Share API on mobile if available
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [new File([blob], filename, { type: blob.type })] })) {
        const file = new File([blob], filename, { type: blob.type });
        await navigator.share({ files: [file], title: project.name });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Download error:', err);
    }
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
            <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-background" />
            </div>
            <span className="text-xl font-display font-bold bg-gradient-primary bg-clip-text text-transparent">
              cliply.pro
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <CreditsDisplay />
            <Dialog open={purchaseDialogOpen} onOpenChange={setPurchaseDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  size="sm" 
                  className="bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/35 hover:shadow-primary/60 transition-all hover:brightness-110"
                >
                  <Plus className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Buy Credits</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Purchase Credits
                  </DialogTitle>
                  <DialogDescription>
                    Choose a credit package to continue creating amazing content
                  </DialogDescription>
                </DialogHeader>
                <CreditPackages onPurchaseComplete={() => setPurchaseDialogOpen(false)} />
              </DialogContent>
            </Dialog>
            <Link to="/usage" className="hidden sm:block">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                <History className="w-4 h-4 mr-2" />
                Usage
              </Button>
            </Link>
            <span className="text-sm text-muted-foreground hidden lg:block">
              {user.email}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Welcome section */}
          <div className="mb-12">
            <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
              Welcome to your studio
            </h1>
            <p className="text-muted-foreground text-lg">
              Create stunning AI-powered videos in minutes
            </p>
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Link to="/studio">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl p-6 border border-primary/30 cursor-pointer group h-full"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Video className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-heading font-semibold mb-2">Generate Video</h3>
                <p className="text-muted-foreground">
                  Create AI videos with our advanced engine
                </p>
              </motion.div>
            </Link>

            <Link to="/studio?mode=image">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-card/50 backdrop-blur-sm rounded-2xl p-6 border border-border/50 cursor-pointer group h-full"
              >
                <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <ImageIcon className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="text-xl font-heading font-semibold mb-2">Generate Image</h3>
                <p className="text-muted-foreground">
                  Create AI images from prompts or photos
                </p>
              </motion.div>
            </Link>

            <Link to="/studio?tab=social">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-gradient-to-br from-accent/10 to-primary/10 rounded-2xl p-6 border border-accent/30 cursor-pointer group h-full"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Share2 className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-heading font-semibold mb-2">Social Media</h3>
                <p className="text-muted-foreground">
                  Schedule posts, track followers & analytics
                </p>
              </motion.div>
            </Link>
          </div>

          {/* Recent projects */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-xl font-display font-semibold">Recent Projects</h2>
              </div>
              {recentProjects.length > 0 && (
                <Link to="/studio" className="text-sm text-primary hover:underline">
                  View all
                </Link>
              )}
            </div>

            {/* Project Preview Dialog */}
            <Dialog open={!!previewProject} onOpenChange={(open) => !open && setPreviewProject(null)}>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    {previewProject?.content_type === 'video' ? <Video className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
                    {previewProject?.name}
                  </DialogTitle>
                </DialogHeader>
                {previewProject?.result_url && (
                  <div className="rounded-lg overflow-hidden bg-muted max-h-[60vh] flex items-center justify-center">
                    {previewProject.content_type === 'video' ? (
                      <video src={previewProject.result_url} controls autoPlay loop className="w-full h-full object-contain max-h-[60vh]" />
                    ) : (
                      <img src={previewProject.result_url} alt={previewProject.name} className="w-full h-full object-contain max-h-[60vh]" />
                    )}
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" onClick={() => previewProject && handleDownloadProject(previewProject)} className="flex-1">
                    <Download className="w-4 h-4 mr-2" />
                    Pobierz / Udostępnij
                  </Button>
                  <Button onClick={() => { setPreviewProject(null); navigate('/studio'); }} className="flex-1 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Otwórz Studio
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {previewProject && format(new Date(previewProject.created_at), "d MMMM yyyy, HH:mm")}
                </p>
              </DialogContent>
            </Dialog>

            {projectsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="aspect-square rounded-xl bg-card/50 animate-pulse" />
                ))}
              </div>
            ) : recentProjects.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {recentProjects.map((project) => (
                  <motion.div
                    key={project.id}
                    whileHover={{ scale: 1.03 }}
                    className="relative aspect-square rounded-xl overflow-hidden bg-card/50 border border-border/50 group cursor-pointer"
                    onClick={() => setPreviewProject(project)}
                  >
                    {project.thumbnail_url || project.result_url ? (
                      <img
                        src={project.thumbnail_url || project.result_url || ""}
                        alt={project.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted">
                        {project.content_type === "video" ? (
                          <Video className="w-8 h-8 text-muted-foreground" />
                        ) : (
                          <ImageIcon className="w-8 h-8 text-muted-foreground" />
                        )}
                      </div>
                    )}
                    
                    {/* Video indicator */}
                    {project.content_type === "video" && (
                      <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center">
                        <Play className="w-3 h-3 text-foreground fill-current" />
                      </div>
                    )}
                    
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                      <p className="text-sm font-medium text-foreground truncate">{project.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(project.created_at), "d MMM")}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="bg-card/30 backdrop-blur-sm rounded-2xl border border-border/50 p-12 text-center">
                <Video className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No projects yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start creating to see your projects here
                </p>
                <Link to="/studio">
                  <Button className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold">
                    <Plus className="w-4 h-4 mr-2" />
                    Go to Studio
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Dashboard;
