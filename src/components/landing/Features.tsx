import { motion } from "framer-motion";
import { 
  FileText, 
  Image, 
  Wand2, 
  Palette, 
  FolderOpen, 
  Shield,
  Sparkles,
  Zap
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "AI Script Generation",
    description: "Create viral-ready video scripts instantly. Choose tone, length, and platform — AI handles the rest.",
    gradient: "from-primary to-primary/60",
  },
  {
    icon: Image,
    title: "AI Video & Image Creation",
    description: "Generate stunning videos with Runway, Luma, or Kling. Create images for any style — portraits, products, landscapes.",
    gradient: "from-accent to-accent/60",
  },
  {
    icon: Palette,
    title: "Voice Narration & Captions",
    description: "Add professional ElevenLabs voiceovers and auto-synced captions. Multiple styles: Minimal, Bold, Highlight, Karaoke.",
    gradient: "from-secondary to-secondary/60",
  },
  {
    icon: Wand2,
    title: "Multi-Platform Export",
    description: "Automatic aspect ratio and format optimization for TikTok, Instagram Reels, YouTube Shorts, Facebook, and X.",
    gradient: "from-primary to-accent",
  },
  {
    icon: FolderOpen,
    title: "Project Management",
    description: "Organize content in folders, track generation history, preview projects, and download in multiple formats.",
    gradient: "from-accent to-secondary",
  },
  {
    icon: Shield,
    title: "Style Presets Library",
    description: "Choose from cinematic, anime, realistic, abstract styles — or create custom presets for consistent branding.",
    gradient: "from-secondary to-primary",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

export const Features = () => {
  return (
    <section id="features" className="relative py-32 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-radial" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container relative z-10 mx-auto px-4">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-2 mb-6"
          >
            <Sparkles className="h-4 w-4 text-accent" />
            <span className="text-sm font-medium text-accent">Powerful Features</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading text-4xl font-bold sm:text-5xl"
          >
            Everything You Need to
            <br />
            <span className="text-gradient-primary">Create Viral Content</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 text-lg text-muted-foreground"
          >
            From AI-powered scripts to stunning visuals, cliply.pro gives you all the tools
            to create professional short-form content in minutes.
          </motion.p>
        </div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group relative"
            >
              <div className="glass-card h-full p-8 transition-all duration-500 hover:border-primary/30 hover:bg-card/60">
                {/* Icon */}
                <div className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg`}>
                  <feature.icon className="h-7 w-7 text-primary-foreground" />
                </div>

                {/* Content */}
                <h3 className="font-heading text-xl font-semibold mb-3 text-foreground group-hover:text-primary transition-colors">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>

                {/* Hover Glow */}
                <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 blur-xl transition-opacity group-hover:opacity-100" />
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-2 text-primary">
            <Zap className="h-5 w-5" />
            <span className="font-medium">All features included in every plan</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
