import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';
import { SEOHead } from '@/components/SEOHead';
import { 
  Video, 
  Image, 
  Mic2, 
  Subtitles, 
  Sparkles, 
  Zap,
  FileText,
  Palette,
  FolderOpen,
  Shield,
  Globe,
  Layers,
  ArrowRight,
  Download,
  FileDown,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

const features = [
  {
    icon: Video,
    title: 'AI Video Generation',
    description: 'Create professional videos using our advanced AI video engine.',
    details: [
      'Prompt to Video - generate video from text description',
      'Script to Video - turn a script into video',
      'Image to Video - animate your images with AI',
      'Talking Avatar - create an animated presenter',
    ],
  },
  {
    icon: Image,
    title: 'AI Image Generation',
    description: 'Generate images in various styles and categories using the latest generative models.',
    details: [
      'Portraits and photos of people',
      'Landscapes and nature scenes',
      'Product photos for e-commerce',
      'Architecture and interiors',
      'Sci-fi, fantasy, and concept art',
    ],
  },
  {
    icon: FileText,
    title: 'AI Script Generator',
    description: 'Automatically generate video scripts tailored to your topic, tone, and length.',
    details: [
      'Tone selection: professional, casual, humorous',
      'Script length control',
      'Social media platform optimization',
      'Word count and estimated duration',
    ],
  },
  {
    icon: Mic2,
    title: 'Voice Narration',
    description: 'Add professional voice narration to your videos using ElevenLabs technology.',
    details: [
      'Wide selection of realistic voices',
      'Support for multiple languages',
      'Natural intonation and emotions',
      'Preview before applying',
    ],
  },
  {
    icon: Subtitles,
    title: 'Dynamic Captions',
    description: 'Automatically generated captions synchronized with audio.',
    details: [
      'Minimal style - simple text',
      'Bold style - bold letters with shadow',
      'Highlight style - word-by-word highlighting',
      'Karaoke style - animated highlighting',
      'Full customization: size, color, position',
    ],
  },
  {
    icon: Palette,
    title: 'Style Presets',
    description: 'Choose from a library of ready-made visual styles or create your own.',
    details: [
      'Predefined artistic styles',
      'Prompt modifiers for consistent look',
      'Categories: cinematic, anime, realistic, abstract',
      'Ability to save custom presets',
    ],
  },
  {
    icon: FolderOpen,
    title: 'Project Management',
    description: 'Organize your projects in folders and manage your content library.',
    details: [
      'Create thematic folders',
      'History of all generations',
      'Preview and playback projects',
      'Download in various formats',
    ],
  },
  {
    icon: Globe,
    title: 'Multi-Platform Export',
    description: 'Export content optimized for specific social media platforms.',
    details: [
      'TikTok (9:16, 1080x1920)',
      'Instagram Reels (9:16, 1080x1920)',
      'YouTube Shorts (9:16, 1080x1920)',
      'Facebook and Twitter/X',
      'Automatic format adjustment',
    ],
  },
];

const providers = [
  {
    name: 'Quick Generation',
    description: 'Fast and reliable results, great for quick iterations',
  },
  {
    name: 'High Quality',
    description: 'Cinematic quality with realistic camera movements',
  },
  {
    name: 'Ultra Quality',
    description: 'Ultra-realistic results, best for detailed scenes and portraits',
  },
];

const Documentation = () => {
  const [exporting, setExporting] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const downloadMarkdown = async () => {
    setExporting('md');
    try {
      const response = await fetch('/docs/reely-documentation.md');
      const text = await response.text();
      const blob = new Blob([text], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cliply-documentation.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Markdown file downloaded');
    } catch (error) {
      toast.error('Error downloading file');
    }
    setExporting(null);
  };

  const downloadPDF = async () => {
    setExporting('pdf');
    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        toast.error('Popup blocked. Please check your browser settings.');
        setExporting(null);
        return;
      }

      const response = await fetch('/docs/reely-documentation.md');
      const markdown = await response.text();

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>cliply.pro - Documentation</title>
          <style>
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              font-size: 12pt; 
              line-height: 1.6; 
              max-width: 800px; 
              margin: 0 auto; 
              padding: 40px 20px;
              color: #1f2937;
            }
            h1 { font-size: 28pt; color: #7c3aed; margin-top: 32pt; margin-bottom: 16pt; }
            h2 { font-size: 20pt; color: #7c3aed; margin-top: 24pt; border-bottom: 2px solid #e5e7eb; padding-bottom: 8pt; }
            h3 { font-size: 14pt; color: #374151; margin-top: 18pt; }
            table { border-collapse: collapse; width: 100%; margin: 16pt 0; }
            th, td { border: 1px solid #d1d5db; padding: 10pt; text-align: left; }
            th { background-color: #f3f4f6; font-weight: 600; }
            ul, ol { margin-left: 24pt; margin-bottom: 12pt; }
            li { margin: 6pt 0; }
            strong { font-weight: 600; }
            code { background-color: #f3f4f6; padding: 2pt 6pt; border-radius: 4px; font-family: 'Consolas', monospace; font-size: 10pt; }
            hr { border: none; border-top: 1px solid #e5e7eb; margin: 24pt 0; }
            p { margin-bottom: 12pt; }
          </style>
        </head>
        <body>
          ${markdown
            .replace(/^# (.*$)/gm, '<h1>$1</h1>')
            .replace(/^## (.*$)/gm, '<h2>$1</h2>')
            .replace(/^### (.*$)/gm, '<h3>$1</h3>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/^- (.*$)/gm, '<li>$1</li>')
            .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/\|(.+)\|/g, (match) => {
              const cells = match.split('|').filter(c => c.trim());
              if (cells.every(c => c.trim().match(/^-+$/))) return '';
              return '<tr>' + cells.map(c => `<td>${c.trim()}</td>`).join('') + '</tr>';
            })
            .replace(/(<tr>.*<\/tr>\n?)+/g, '<table>$&</table>')
            .replace(/---/g, '<hr>')
            .replace(/✅/g, '✓')
          }
        </body>
        </html>
      `;

      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      printWindow.onload = () => {
        printWindow.print();
        printWindow.onafterprint = () => printWindow.close();
      };
      
      toast.success('Print dialog opened - select "Save as PDF"');
    } catch (error) {
      console.error('PDF error:', error);
      toast.error('Error generating PDF');
    }
    setExporting(null);
  };

  const downloadWord = async () => {
    setExporting('docx');
    try {
      const response = await fetch('/docs/reely-documentation.md');
      const markdown = await response.text();
      
      const htmlContent = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" 
              xmlns:w="urn:schemas-microsoft-com:office:word" 
              xmlns="http://www.w3.org/TR/REC-html40">
        <head>
          <meta charset="utf-8">
          <title>cliply.pro - Documentation</title>
          <style>
            body { font-family: Calibri, sans-serif; font-size: 11pt; line-height: 1.5; }
            h1 { font-size: 24pt; color: #7c3aed; margin-top: 24pt; }
            h2 { font-size: 18pt; color: #7c3aed; margin-top: 18pt; border-bottom: 1px solid #e5e7eb; padding-bottom: 6pt; }
            h3 { font-size: 14pt; color: #1f2937; margin-top: 14pt; }
            table { border-collapse: collapse; width: 100%; margin: 12pt 0; }
            th, td { border: 1px solid #d1d5db; padding: 8pt; text-align: left; }
            th { background-color: #f3f4f6; font-weight: bold; }
            ul, ol { margin-left: 20pt; }
            li { margin: 4pt 0; }
            strong { font-weight: bold; }
            code { background-color: #f3f4f6; padding: 2pt 4pt; font-family: Consolas, monospace; }
          </style>
        </head>
        <body>
          ${markdown
            .replace(/^# (.*$)/gm, '<h1>$1</h1>')
            .replace(/^## (.*$)/gm, '<h2>$1</h2>')
            .replace(/^### (.*$)/gm, '<h3>$1</h3>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/^- (.*$)/gm, '<li>$1</li>')
            .replace(/^(\d+)\. (.*$)/gm, '<li>$2</li>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/\|(.+)\|/g, (match) => {
              const cells = match.split('|').filter(c => c.trim());
              return '<tr>' + cells.map(c => `<td>${c.trim()}</td>`).join('') + '</tr>';
            })
            .replace(/---/g, '<hr>')
            .replace(/✅/g, '✓')
          }
        </body>
        </html>
      `;
      
      const blob = new Blob([htmlContent], { 
        type: 'application/msword;charset=utf-8' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cliply-documentation.doc';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Word file downloaded');
    } catch (error) {
      toast.error('Error generating Word file');
    }
    setExporting(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Documentation"
        description="Learn how to use cliply.pro to create AI-powered short-form videos. Step-by-step guides for script generation, image creation, and publishing."
        canonical="https://cliply.pro/docs"
      />
      <Navbar />
      
      <main className="pt-24">
        {/* Hero Section */}
        <section className="relative py-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
          <div className="container mx-auto px-4 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto text-center"
            >
              <span className="inline-block mb-4 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
                Documentation
              </span>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
                Everything About <span className="text-primary">cliply.pro</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                Complete guide to the AI-powered video and image content creation platform.
              </p>
              <div className="flex flex-wrap justify-center gap-4 mb-8">
                <Button asChild size="lg" variant="glow">
                  <Link to="/studio">
                    Start Creating
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="#features">
                    See Features
                  </a>
                </Button>
              </div>
              
              {/* Download Buttons */}
              <div className="flex flex-wrap justify-center gap-3">
                <span className="text-sm text-muted-foreground self-center mr-2">
                  <Download className="h-4 w-4 inline mr-1" />
                  Download documentation:
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadMarkdown}
                  disabled={exporting !== null}
                  className="gap-2"
                >
                  {exporting === 'md' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileDown className="h-4 w-4" />
                  )}
                  Markdown
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadPDF}
                  disabled={exporting !== null}
                  className="gap-2"
                >
                  {exporting === 'pdf' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileDown className="h-4 w-4" />
                  )}
                  PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadWord}
                  disabled={exporting !== null}
                  className="gap-2"
                >
                  {exporting === 'docx' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <FileDown className="h-4 w-4" />
                  )}
                  Word
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* What is cliply.pro Section */}
        <div ref={contentRef}>
        <section className="py-20 bg-card/30">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-6 flex items-center gap-3">
                  <Sparkles className="h-8 w-8 text-primary" />
                  What is cliply.pro?
                </h2>
                <div className="prose prose-lg prose-invert max-w-none">
                  <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                    <strong className="text-foreground">cliply.pro</strong> is a comprehensive platform for creating video 
                    and image content using the latest artificial intelligence technologies. It was designed 
                    for content creators, marketers, and agencies who want to quickly and efficiently produce 
                    engaging materials for social media platforms.
                  </p>
                  <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                    The platform combines script generation, image and video creation, professional voice 
                    narration, and automatic captions - all in one place. Powered by cutting-edge AI technology, 
                    we offer the highest quality generated content.
                  </p>
                  <div className="grid md:grid-cols-3 gap-6 mt-8">
                    <div className="bg-background/50 rounded-xl p-6 border border-border/50">
                      <Zap className="h-8 w-8 text-primary mb-3" />
                      <h3 className="font-semibold text-foreground mb-2">Speed</h3>
                      <p className="text-sm text-muted-foreground">
                        Generate content in minutes instead of hours. Automate the entire production process.
                      </p>
                    </div>
                    <div className="bg-background/50 rounded-xl p-6 border border-border/50">
                      <Layers className="h-8 w-8 text-primary mb-3" />
                      <h3 className="font-semibold text-foreground mb-2">Versatility</h3>
                      <p className="text-sm text-muted-foreground">
                        From script to finished video with narration and captions - all in one tool.
                      </p>
                    </div>
                    <div className="bg-background/50 rounded-xl p-6 border border-border/50">
                      <Shield className="h-8 w-8 text-primary mb-3" />
                      <h3 className="font-semibold text-foreground mb-2">Quality</h3>
                      <p className="text-sm text-muted-foreground">
                        The best AI models on the market guarantee professional quality for every generation.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="inline-block mb-4 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
                Features
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                Complete Feature List
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card/50 backdrop-blur-sm rounded-2xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-primary/10 text-primary shrink-0">
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-heading text-xl font-semibold text-foreground mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        {feature.description}
                      </p>
                      <ul className="space-y-2">
                        {feature.details.map((detail, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <ArrowRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Video Providers Section */}
        <section className="py-20 bg-card/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
                Video Generation Providers
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Choose the AI provider best suited to your needs
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {providers.map((provider, index) => (
                <motion.div
                  key={provider.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-background/50 rounded-xl p-6 border border-border/50 text-center"
                >
                  <h3 className="font-heading text-xl font-semibold text-foreground mb-2">
                    {provider.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {provider.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
                How It Works
              </h2>
            </motion.div>

            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-4 gap-6">
                {[
                  { step: 1, title: 'Choose Type', desc: 'Decide whether you want to generate an image or video' },
                  { step: 2, title: 'Describe Vision', desc: 'Enter a prompt describing what you want to create' },
                  { step: 3, title: 'Choose Style', desc: 'Apply a style preset or use your own' },
                  { step: 4, title: 'Generate', desc: 'AI will create the content in a few minutes' },
                ].map((item, index) => (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="text-center"
                  >
                    <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold text-xl flex items-center justify-center mx-auto mb-4">
                      {item.step}
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-card/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-2xl mx-auto text-center"
            >
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
                Ready to Create?
              </h2>
              <p className="text-muted-foreground mb-8">
                Join thousands of creators using cliply.pro
              </p>
              <Button asChild size="lg" variant="glow">
                <Link to="/auth">
                  Create Free Account
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Documentation;
