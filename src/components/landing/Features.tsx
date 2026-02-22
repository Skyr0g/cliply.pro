import { motion } from "framer-motion";
import { FileText, Image, Wand2, Palette, FolderOpen, Shield, Sparkles, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";

const featureKeys = [
  { key: "scriptGeneration", icon: FileText, gradient: "from-primary to-primary/60" },
  { key: "videoImageCreation", icon: Image, gradient: "from-accent to-accent/60" },
  { key: "voiceCaptions", icon: Palette, gradient: "from-secondary to-secondary/60" },
  { key: "multiPlatform", icon: Wand2, gradient: "from-primary to-accent" },
  { key: "projectManagement", icon: FolderOpen, gradient: "from-accent to-secondary" },
  { key: "stylePresets", icon: Shield, gradient: "from-secondary to-primary" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export const Features = () => {
  const { t } = useTranslation();

  return (
    <section id="features" className="relative py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-radial" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container relative z-10 mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center mb-20">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-2 mb-6">
            <Sparkles className="h-4 w-4 text-accent" />
            <span className="text-sm font-medium text-accent">{t('features.badge')}</span>
          </motion.div>

          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }} className="font-heading text-4xl font-bold sm:text-5xl">
            {t('features.title')}
            <br />
            <span className="text-gradient-primary">{t('features.titleHighlight')}</span>
          </motion.h2>

          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }} className="mt-6 text-lg text-muted-foreground">
            {t('features.subtitle')}
          </motion.p>
        </div>

        <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featureKeys.map((feature) => (
            <motion.div key={feature.key} variants={itemVariants} className="group relative">
              <div className="glass-card h-full p-8 transition-all duration-500 hover:border-primary/30 hover:bg-card/60">
                <div className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg`}>
                  <feature.icon className="h-7 w-7 text-primary-foreground" />
                </div>
                <h3 className="font-heading text-xl font-semibold mb-3 text-foreground group-hover:text-primary transition-colors">
                  {t(`features.items.${feature.key}.title`)}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t(`features.items.${feature.key}.description`)}
                </p>
                <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 blur-xl transition-opacity group-hover:opacity-100" />
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 text-primary">
            <Zap className="h-5 w-5" />
            <span className="font-medium">{t('features.allIncluded')}</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
