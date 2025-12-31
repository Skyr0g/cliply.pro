import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
  {
    question: "Czym jest Reely.ai?",
    answer:
      "Reely.ai to platforma do tworzenia treści wideo z wykorzystaniem sztucznej inteligencji. Pozwala generować skrypty, obrazy, wideo oraz dodawać profesjonalną narrację głosową i napisy - wszystko w jednym miejscu.",
  },
  {
    question: "Jak działa generowanie wideo?",
    answer:
      "Proces jest prosty: wpisujesz opis lub prompt, wybierasz styl wizualny, a nasza AI generuje dla Ciebie obraz lub wideo. Możesz też przesłać własny obraz jako bazę. Cały proces trwa zaledwie kilka minut.",
  },
  {
    question: "Jakie platformy social media są wspierane?",
    answer:
      "Wspieramy wszystkie popularne platformy: TikTok, Instagram Reels, YouTube Shorts, Facebook i Twitter/X. Automatycznie dostosowujemy format i proporcje wideo do wymagań każdej platformy.",
  },
  {
    question: "Czy mogę używać własnych obrazów?",
    answer:
      "Tak! Możesz przesłać własne zdjęcia i obrazy, które posłużą jako baza do generowania wideo. To świetny sposób na animowanie produktów, portretów czy grafik marketingowych.",
  },
  {
    question: "Jak działają napisy i narracja głosowa?",
    answer:
      "Korzystamy z technologii ElevenLabs do generowania realistycznej narracji głosowej. Możesz wybrać spośród wielu głosów i języków. Napisy są automatycznie synchronizowane z dźwiękiem i w pełni konfigurowalne.",
  },
  {
    question: "Jaki jest koszt korzystania z platformy?",
    answer:
      "Oferujemy elastyczne plany cenowe dostosowane do Twoich potrzeb. Plan Starter jest idealny dla początkujących twórców, Creator dla aktywnych użytkowników, a Business dla zespołów i agencji. Sprawdź sekcję cennika powyżej.",
  },
];

export const FAQ = () => {
  return (
    <section className="relative py-24" id="faq">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            FAQ
          </span>
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Często zadawane pytania
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Znajdź odpowiedzi na najczęściej zadawane pytania o Reely.ai
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="mx-auto max-w-3xl">
          <Accordion type="single" collapsible className="w-full">
            {faqItems.map((item, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border-b border-border/50 data-[state=open]:bg-card/50"
              >
                <AccordionTrigger className="px-4 py-5 text-left text-base font-medium text-foreground hover:no-underline hover:text-primary transition-colors">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-5 text-muted-foreground">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Contact CTA */}
        <div className="mt-12 text-center">
          <p className="text-muted-foreground">
            Nie znalazłeś odpowiedzi na swoje pytanie?{" "}
            <button
              onClick={() => {
                const feedbackBtn = document.querySelector('[aria-label="Wyślij feedback"]') as HTMLButtonElement;
                if (feedbackBtn) feedbackBtn.click();
              }}
              className="text-primary hover:underline font-medium"
            >
              Skontaktuj się z nami
            </button>
          </p>
        </div>
      </div>
    </section>
  );
};
