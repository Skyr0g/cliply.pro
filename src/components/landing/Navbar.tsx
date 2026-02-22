import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Menu, X, Play, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";
import { LanguageSelector } from "@/components/LanguageSelector";

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useTranslation();

  const navLinks = [
    { label: t('nav.features'), href: "#features" },
    { label: t('nav.explore'), href: "/gallery", isRoute: true },
    { label: t('nav.docs'), href: "/docs", isRoute: true },
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav className="mt-4 flex items-center justify-between rounded-2xl glass px-6 py-4 relative">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent to-secondary">
              <Play className="h-5 w-5 fill-primary-foreground text-primary-foreground" />
              <div className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-br from-primary via-accent to-secondary opacity-50 blur-lg" />
            </div>
            <span className="font-heading text-xl font-bold text-foreground">
              cliply<span className="text-primary">.pro</span>
            </span>
          </Link>

          {/* Desktop Nav - centered */}
          <div className="hidden items-center justify-center gap-8 md:flex absolute left-1/2 -translate-x-1/2">
            {navLinks.map((link) => (
              link.isRoute ? (
                <Link
                  key={link.label}
                  to={link.href}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              )
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden items-center gap-3 md:flex">
            <LanguageSelector />
            {user ? (
              <Button variant="glow" size="sm" className="gap-2" asChild>
                <Link to="/studio">
                  <Sparkles className="h-4 w-4" />
                  {t('nav.studio')}
                </Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/auth">{t('nav.signIn')}</Link>
                </Button>
                <Button variant="glow" size="sm" className="gap-2" asChild>
                  <Link to="/auth?mode=signup">
                    <Sparkles className="h-4 w-4" />
                    {t('nav.getStarted')}
                  </Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted md:hidden"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="mt-2 rounded-2xl glass p-6 md:hidden"
            >
              <div className="flex flex-col gap-4">
                {navLinks.map((link) => (
                  link.isRoute ? (
                    <Link
                      key={link.label}
                      to={link.href}
                      onClick={() => setIsOpen(false)}
                      className="text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className="text-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </a>
                  )
                ))}
                <div className="pt-2">
                  <LanguageSelector variant="settings" />
                </div>
                <div className="mt-2 flex flex-col gap-3">
                  {user ? (
                    <Button variant="glow" className="w-full gap-2" asChild>
                      <Link to="/studio">
                        <Sparkles className="h-4 w-4" />
                        {t('nav.studio')}
                      </Link>
                    </Button>
                  ) : (
                    <>
                      <Button variant="outline" className="w-full" asChild>
                        <Link to="/auth">{t('nav.signIn')}</Link>
                      </Button>
                      <Button variant="glow" className="w-full gap-2" asChild>
                        <Link to="/auth?mode=signup">
                          <Sparkles className="h-4 w-4" />
                          {t('nav.getStarted')}
                        </Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};
