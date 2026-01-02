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
  Music,
  User,
  Palette,
  FolderOpen,
  CreditCard,
  Shield,
  Globe,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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
                Wszystko o <span className="text-primary">Reely.ai</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                Kompletny przewodnik po platformie do tworzenia treści wideo i obrazów 
                z wykorzystaniem sztucznej inteligencji.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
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
            </motion.div>
          </div>
        </section>

        {/* What is Reely Section */}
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
                  Czym jest Reely.ai?
                </h2>
                <div className="prose prose-lg prose-invert max-w-none">
                  <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                    <strong className="text-foreground">Reely.ai</strong> to kompleksowa platforma do tworzenia treści wideo 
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
                Dołącz do tysięcy twórców korzystających z Reely.ai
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
      </main>

      <Footer />
    </div>
  );
};

export default Documentation;
