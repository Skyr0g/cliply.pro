import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';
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
  CreditCard,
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
    description: 'Twórz profesjonalne wideo za pomocą zaawansowanych modeli AI. Wspieramy wielu dostawców: Runway, Luma i Kling.',
    details: [
      'Prompt to Video - wygeneruj wideo z opisu tekstowego',
      'Script to Video - zamień gotowy scenariusz w wideo',
      'Music to Video - twórz wizualizacje muzyczne',
      'Article to Video - przekształć artykuły w angażujące wideo',
      'Talking Avatar - stwórz animowanego prezentera',
    ],
  },
  {
    icon: Image,
    title: 'AI Image Generation',
    description: 'Generuj obrazy w różnych stylach i kategoriach za pomocą najnowszych modeli generatywnych.',
    details: [
      'Portrety i zdjęcia osób',
      'Krajobrazy i sceny przyrodnicze',
      'Zdjęcia produktowe do e-commerce',
      'Architektura i wnętrza',
      'Sci-fi, fantasy i sztuka konceptualna',
    ],
  },
  {
    icon: FileText,
    title: 'AI Script Generator',
    description: 'Automatycznie generuj scenariusze wideo dostosowane do tematu, tonu i długości.',
    details: [
      'Wybór tonu: profesjonalny, casualowy, humorystyczny',
      'Kontrola długości scenariusza',
      'Optymalizacja pod platformy social media',
      'Licznik słów i szacowany czas trwania',
    ],
  },
  {
    icon: Mic2,
    title: 'Voice Narration',
    description: 'Dodaj profesjonalną narrację głosową do swoich filmów dzięki technologii ElevenLabs.',
    details: [
      'Szeroki wybór realistycznych głosów',
      'Wsparcie dla wielu języków',
      'Naturalna intonacja i emocje',
      'Możliwość odsłuchu przed zastosowaniem',
    ],
  },
  {
    icon: Subtitles,
    title: 'Dynamic Captions',
    description: 'Automatycznie generowane napisy zsynchronizowane z dźwiękiem.',
    details: [
      'Styl Minimal - prosty tekst',
      'Styl Bold - pogrubione litery z cieniem',
      'Styl Highlight - podświetlanie słowo po słowie',
      'Styl Karaoke - animowane podświetlanie',
      'Pełna personalizacja: rozmiar, kolor, pozycja',
    ],
  },
  {
    icon: Palette,
    title: 'Style Presets',
    description: 'Wybieraj z biblioteki gotowych stylów wizualnych lub twórz własne.',
    details: [
      'Predefiniowane style artystyczne',
      'Modyfikatory promptów dla spójnego wyglądu',
      'Kategorie: cinematic, anime, realistic, abstract',
      'Możliwość zapisywania własnych presetów',
    ],
  },
  {
    icon: FolderOpen,
    title: 'Project Management',
    description: 'Organizuj swoje projekty w foldery i zarządzaj biblioteką treści.',
    details: [
      'Tworzenie folderów tematycznych',
      'Historia wszystkich generacji',
      'Podgląd i odtwarzanie projektów',
      'Pobieranie w różnych formatach',
    ],
  },
  {
    icon: Globe,
    title: 'Multi-Platform Export',
    description: 'Eksportuj treści zoptymalizowane pod konkretne platformy social media.',
    details: [
      'TikTok (9:16, 1080x1920)',
      'Instagram Reels (9:16, 1080x1920)',
      'YouTube Shorts (9:16, 1080x1920)',
      'Facebook i Twitter/X',
      'Automatyczne dostosowanie formatu',
    ],
  },
];

const providers = [
  {
    name: 'Runway',
    description: 'Gen3a Turbo - szybka i wysokiej jakości generacja wideo',
    credits: 10,
  },
  {
    name: 'Luma',
    description: 'Dream Machine - zaawansowane efekty i płynne animacje',
    credits: 15,
  },
  {
    name: 'Kling',
    description: 'Najnowszy model z rewolucyjną jakością ruchu',
    credits: 20,
  },
];

const pricingTiers = [
  {
    name: 'Basic',
    price: 9.99,
    credits: 100,
    features: ['~10 generacji wideo', '~20 generacji obrazów', 'Podstawowe wsparcie'],
  },
  {
    name: 'Pro',
    price: 19.99,
    credits: 300,
    features: ['~30 generacji wideo', '~60 generacji obrazów', 'Priorytetowe wsparcie', 'Wczesny dostęp do funkcji'],
    popular: true,
  },
  {
    name: 'Unlimited',
    price: 39.99,
    credits: 800,
    features: ['~80 generacji wideo', '~160 generacji obrazów', 'Premium wsparcie', 'Własne presety stylów'],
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
      a.download = 'Cliply-Dokumentacja.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Pobrano plik Markdown');
    } catch (error) {
      toast.error('Błąd podczas pobierania');
    }
    setExporting(null);
  };

  const downloadPDF = async () => {
    setExporting('pdf');
    try {
      // Create a new window with print-optimized content
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        toast.error('Zablokowano otwieranie okna. Sprawdź ustawienia przeglądarki.');
        setExporting(null);
        return;
      }

      // Fetch the markdown documentation
      const response = await fetch('/docs/reely-documentation.md');
      const markdown = await response.text();

      // Convert markdown to styled HTML for printing
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>cliply.pro - Dokumentacja</title>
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
      
      // Wait for content to load, then trigger print dialog
      printWindow.onload = () => {
        printWindow.print();
        // Close the window after printing (or canceling)
        printWindow.onafterprint = () => printWindow.close();
      };
      
      toast.success('Otwarto okno drukowania - wybierz "Zapisz jako PDF"');
    } catch (error) {
      console.error('PDF error:', error);
      toast.error('Błąd podczas generowania PDF');
    }
    setExporting(null);
  };

  const downloadWord = async () => {
    setExporting('docx');
    try {
      const response = await fetch('/docs/reely-documentation.md');
      const markdown = await response.text();
      
      // Convert markdown to HTML-like content for Word
      const htmlContent = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" 
              xmlns:w="urn:schemas-microsoft-com:office:word" 
              xmlns="http://www.w3.org/TR/REC-html40">
        <head>
          <meta charset="utf-8">
          <title>cliply.pro - Dokumentacja</title>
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
      a.download = 'Cliply-Dokumentacja.doc';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Pobrano plik Word');
    } catch (error) {
      toast.error('Błąd podczas generowania Word');
    }
    setExporting(null);
  };

  return (
    <div className="min-h-screen bg-background">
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
                Dokumentacja
              </span>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
                Wszystko o <span className="text-primary">cliply.pro</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                Kompletny przewodnik po platformie do tworzenia treści wideo i obrazów 
                z wykorzystaniem sztucznej inteligencji.
              </p>
              <div className="flex flex-wrap justify-center gap-4 mb-8">
                <Button asChild size="lg" variant="glow">
                  <Link to="/studio">
                    Rozpocznij tworzenie
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="#features">
                    Zobacz funkcje
                  </a>
                </Button>
              </div>
              
              {/* Download Buttons */}
              <div className="flex flex-wrap justify-center gap-3">
                <span className="text-sm text-muted-foreground self-center mr-2">
                  <Download className="h-4 w-4 inline mr-1" />
                  Pobierz dokumentację:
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

        {/* What is Reely Section - Content for PDF */}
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
                  Czym jest cliply.pro?
                </h2>
                <div className="prose prose-lg prose-invert max-w-none">
                  <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                    <strong className="text-foreground">cliply.pro</strong> to kompleksowa platforma do tworzenia treści wideo 
                    i obrazów z wykorzystaniem najnowszych technologii sztucznej inteligencji. Została zaprojektowana 
                    z myślą o twórcach treści, marketerach i agencjach, którzy chcą szybko i efektywnie produkować 
                    angażujące materiały na platformy social media.
                  </p>
                  <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                    Platforma łączy w sobie generowanie scenariuszy, tworzenie obrazów i wideo, profesjonalną narrację 
                    głosową oraz automatyczne napisy - wszystko w jednym miejscu. Dzięki integracji z wiodącymi 
                    dostawcami AI (Runway, Luma, Kling) oraz technologią ElevenLabs, oferujemy najwyższą jakość 
                    generowanych treści.
                  </p>
                  <div className="grid md:grid-cols-3 gap-6 mt-8">
                    <div className="bg-background/50 rounded-xl p-6 border border-border/50">
                      <Zap className="h-8 w-8 text-primary mb-3" />
                      <h3 className="font-semibold text-foreground mb-2">Szybkość</h3>
                      <p className="text-sm text-muted-foreground">
                        Generuj treści w minuty zamiast godzin. Automatyzacja całego procesu produkcji.
                      </p>
                    </div>
                    <div className="bg-background/50 rounded-xl p-6 border border-border/50">
                      <Layers className="h-8 w-8 text-primary mb-3" />
                      <h3 className="font-semibold text-foreground mb-2">Wszechstronność</h3>
                      <p className="text-sm text-muted-foreground">
                        Od scenariusza po gotowe wideo z narracją i napisami - wszystko w jednym narzędziu.
                      </p>
                    </div>
                    <div className="bg-background/50 rounded-xl p-6 border border-border/50">
                      <Shield className="h-8 w-8 text-primary mb-3" />
                      <h3 className="font-semibold text-foreground mb-2">Jakość</h3>
                      <p className="text-sm text-muted-foreground">
                        Najlepsze modele AI na rynku gwarantują profesjonalną jakość każdej generacji.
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
                Funkcjonalności
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                Pełna lista funkcji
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
                Dostawcy generacji wideo
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Wybierz dostawcę AI najlepiej dopasowanego do Twoich potrzeb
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
                  <p className="text-sm text-muted-foreground mb-4">
                    {provider.description}
                  </p>
                  <div className="inline-flex items-center gap-1 text-primary font-semibold">
                    <CreditCard className="h-4 w-4" />
                    {provider.credits} kredytów
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Overview */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
                Plany subskrypcji
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Elastyczne plany dostosowane do Twoich potrzeb
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {pricingTiers.map((tier, index) => (
                <motion.div
                  key={tier.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-card/50 rounded-xl p-6 border ${
                    tier.popular ? 'border-primary' : 'border-border/50'
                  } relative`}
                >
                  {tier.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                      Popularny
                    </span>
                  )}
                  <h3 className="font-heading text-xl font-semibold text-foreground mb-2">
                    {tier.name}
                  </h3>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-foreground">${tier.price}</span>
                    <span className="text-muted-foreground">/msc</span>
                  </div>
                  <p className="text-primary font-semibold mb-4">
                    {tier.credits} kredytów miesięcznie
                  </p>
                  <ul className="space-y-2">
                    {tier.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <ArrowRight className="h-4 w-4 text-primary shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-8">
              <p className="text-muted-foreground mb-4">
                Dostępne również jednorazowe pakiety kredytów: 50 ($4.99), 150 ($9.99), 500 ($19.99)
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 bg-card/30">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
                Jak to działa?
              </h2>
            </motion.div>

            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-4 gap-6">
                {[
                  { step: 1, title: 'Wybierz typ', desc: 'Zdecyduj czy chcesz wygenerować obraz czy wideo' },
                  { step: 2, title: 'Opisz wizję', desc: 'Wpisz prompt opisujący co chcesz stworzyć' },
                  { step: 3, title: 'Wybierz styl', desc: 'Zastosuj preset stylu lub użyj własnego' },
                  { step: 4, title: 'Generuj', desc: 'AI stworzy treść w kilka minut' },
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
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-2xl mx-auto text-center"
            >
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
                Gotowy do tworzenia?
              </h2>
              <p className="text-muted-foreground mb-8">
                Dołącz do tysięcy twórców korzystających z cliply.pro
              </p>
              <Button asChild size="lg" variant="glow">
                <Link to="/auth">
                  Załóż bezpłatne konto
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
