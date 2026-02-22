import { Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export const Footer = () => {
  const { t } = useTranslation();

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="relative border-t border-border bg-card/30">
      <div className="container mx-auto px-4 py-16">
        <div className="grid gap-12 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent to-secondary">
                <Play className="h-5 w-5 fill-primary-foreground text-primary-foreground" />
              </div>
              <span className="font-heading text-xl font-bold text-foreground">
                cliply<span className="text-primary">.pro</span>
              </span>
            </Link>
            <p className="text-muted-foreground max-w-xs mb-6">{t('footer.description')}</p>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">{t('footer.product')}</h4>
            <ul className="space-y-3">
              <li>
                <button onClick={() => scrollToSection("features")} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  {t('footer.features')}
                </button>
              </li>
              <li>
                <Link to="/subscription" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  {t('footer.pricing')}
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  {t('footer.gallery', 'Gallery')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">{t('footer.resources')}</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/docs" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  {t('footer.documentation')}
                </Link>
              </li>
              <li>
                <button onClick={() => scrollToSection("faq")} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">{t('footer.legal')}</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/privacy" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  {t('footer.privacy')}
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                  {t('footer.terms')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-sm text-muted-foreground">{t('footer.copyright')}</p>
          <p className="text-sm text-muted-foreground">{t('footer.builtWith')}</p>
        </div>
      </div>
    </footer>
  );
};
