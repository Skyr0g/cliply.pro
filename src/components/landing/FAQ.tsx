import { useTranslation } from "react-i18next";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqKeys = [
  'whatIs', 'howVideoWorks', 'platforms', 'ownImages', 'captionsVoice', 'pricing',
  'stepByStepVideo', 'aiPromptTips', 'videoContentBestPractices', 'aiToolsComparison',
  'businessUseCases', 'socialPlatformVideo', 'aiVideoAds',
];

export const FAQ = () => {
  const { t } = useTranslation();

  return (
    <section className="relative py-24" id="faq">
      <div className="container mx-auto px-4">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            {t('faq.badge')}
          </span>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            {t('faq.title')}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">{t('faq.subtitle')}</p>
        </div>

        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="w-full">
            {faqKeys.map((key, index) => (
              <AccordionItem key={key} value={`item-${index}`} className="border-b border-border/50 data-[state=open]:bg-card/50">
                <AccordionTrigger className="px-4 py-5 text-left text-base font-medium text-foreground hover:no-underline hover:text-primary transition-colors">
                  {t(`faq.items.${key}.question`)}
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-5 text-muted-foreground">
                  {t(`faq.items.${key}.answer`)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="mt-12 text-center">
          <p className="text-muted-foreground">
            {t('faq.contact')}{" "}
            <button
              onClick={() => {
                const feedbackBtn = document.querySelector('[aria-label="Send feedback"]') as HTMLButtonElement;
                if (feedbackBtn) feedbackBtn.click();
              }}
              className="text-primary hover:underline font-medium"
            >
              {t('faq.contactLink')}
            </button>
          </p>
        </div>
      </div>
    </section>
  );
};
