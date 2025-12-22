import { motion } from "framer-motion";
import { Monitor, Smartphone, Square, RectangleHorizontal, RectangleVertical } from "lucide-react";

const platforms = [
  {
    name: "TikTok",
    aspectRatio: "9:16",
    icon: RectangleVertical,
    optimizedFor: "Vertical videos",
    color: "from-pink-500 to-cyan-400",
  },
  {
    name: "Instagram",
    aspectRatio: "1:1",
    icon: Square,
    optimizedFor: "Feed & Stories",
    color: "from-purple-500 via-pink-500 to-orange-400",
  },
  {
    name: "YouTube Shorts",
    aspectRatio: "9:16",
    icon: RectangleVertical,
    optimizedFor: "Short-form vertical",
    color: "from-red-500 to-red-600",
  },
  {
    name: "Facebook",
    aspectRatio: "16:9",
    icon: RectangleHorizontal,
    optimizedFor: "Wide format videos",
    color: "from-blue-500 to-blue-600",
  },
  {
    name: "X (Twitter)",
    aspectRatio: "16:9",
    icon: RectangleHorizontal,
    optimizedFor: "Video posts",
    color: "from-gray-700 to-gray-900",
  },
  {
    name: "Threads",
    aspectRatio: "4:5",
    icon: Smartphone,
    optimizedFor: "Portrait content",
    color: "from-gray-800 to-gray-900",
  },
];

export const Platforms = () => {
  return (
    <section id="platforms" className="relative py-32 overflow-hidden bg-muted/30">
      {/* Background */}
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container relative z-10 mx-auto px-4">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary/10 px-4 py-2 mb-6"
          >
            <Monitor className="h-4 w-4 text-secondary" />
            <span className="text-sm font-medium text-secondary">Multi-Platform Support</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading text-4xl font-bold sm:text-5xl"
          >
            One Platform,
            <br />
            <span className="text-gradient">Every Channel</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 text-lg text-muted-foreground"
          >
            Automatically optimize your content for each platform's unique requirements.
            Perfect aspect ratios, formats, and best practices — built in.
          </motion.p>
        </div>

        {/* Platform Cards */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {platforms.map((platform, index) => (
            <motion.div
              key={platform.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card/50 p-6 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:bg-card"
            >
              {/* Gradient Accent */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${platform.color}`} />

              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-1">
                    {platform.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {platform.optimizedFor}
                  </p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${platform.color}`}>
                  <platform.icon className="h-5 w-5 text-white" />
                </div>
              </div>

              {/* Aspect Ratio Badge */}
              <div className="inline-flex items-center gap-2 rounded-full bg-muted/50 px-3 py-1">
                <span className="text-xs font-medium text-muted-foreground">Aspect Ratio:</span>
                <span className="text-xs font-bold text-foreground">{platform.aspectRatio}</span>
              </div>

              {/* Hover Glow */}
              <div className="absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100">
                <div className={`absolute inset-0 bg-gradient-to-br ${platform.color} opacity-5`} />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
