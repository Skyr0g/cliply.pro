import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SEOHead } from "@/components/SEOHead";

const NotFound = () => {
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <>
      <SEOHead
        title="Page not found"
        description="The page you are looking for does not exist on cliply.pro."
        noindex
      />
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="mb-4 font-heading text-6xl font-bold text-gradient">404</h1>
          <p className="mb-4 text-xl text-muted-foreground">{t('notFound.message')}</p>
          <a href="/" className="text-primary underline hover:text-primary/90">
            {t('notFound.returnHome')}
          </a>
        </div>
      </div>
    </>
  );
};

export default NotFound;
