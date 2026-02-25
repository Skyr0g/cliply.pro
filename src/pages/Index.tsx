import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { Platforms } from "@/components/landing/Platforms";

import { FAQ } from "@/components/landing/FAQ";
import { Footer } from "@/components/landing/Footer";
import { SEOHead } from "@/components/SEOHead";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "cliply.pro",
  url: "https://cliply.pro",
  logo: "https://cliply.pro/favicon.ico",
  description: "AI-powered short-form video creation platform for TikTok, Instagram Reels, and YouTube Shorts.",
  sameAs: [],
};

const webAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "cliply.pro",
  url: "https://cliply.pro",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    description: "Free credits to get started",
  },
  description: "Create professional short-form videos with AI-powered script generation, image creation, voiceovers, captions, and multi-platform publishing.",
};

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        canonical="https://cliply.pro/"
        jsonLd={[organizationJsonLd, webAppJsonLd] as any}
      />
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Platforms />
        
        <FAQ />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
