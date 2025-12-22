import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Sparkles, LogOut, Video, Wand2, Clock, Plus, Image as ImageIcon } from "lucide-react";
const Dashboard = () => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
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
              Reely.ai
            </span>
          </Link>

          <div className="flex items-center gap-4">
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
                  <ImageIcon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-heading font-semibold mb-2">Generuj obraz</h3>
                <p className="text-muted-foreground">
                  Twórz obrazy AI z promptu lub zdjęcia
                </p>
              </motion.div>
            </Link>

            <Link to="/studio">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-card/50 backdrop-blur-sm rounded-2xl p-6 border border-border/50 cursor-pointer group h-full"
              >
                <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Video className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="text-xl font-heading font-semibold mb-2">Generuj wideo</h3>
                <p className="text-muted-foreground">
                  Twórz wideo AI z Runway ML
                </p>
              </motion.div>
            </Link>

            <Link to="/studio">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="bg-card/50 backdrop-blur-sm rounded-2xl p-6 border border-border/50 cursor-pointer group h-full"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Wand2 className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-xl font-heading font-semibold mb-2">Wybierz styl</h3>
                <p className="text-muted-foreground">
                  10 gotowych stylów lub własne
                </p>
              </motion.div>
            </Link>
          </div>

          {/* Recent projects */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-xl font-display font-semibold">Recent Projects</h2>
            </div>

            <div className="bg-card/30 backdrop-blur-sm rounded-2xl border border-border/50 p-12 text-center">
              <Video className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Brak projektów</h3>
              <p className="text-muted-foreground mb-6">
                Zacznij tworzyć, aby zobaczyć swoje projekty
              </p>
              <Link to="/studio">
                <Button className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-semibold">
                  <Plus className="w-4 h-4 mr-2" />
                  Przejdź do studia
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Dashboard;
