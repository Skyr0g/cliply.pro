import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
  {
    question: "What is cliply.pro?",
    answer:
      "cliply.pro is an AI-powered video creation platform. It allows you to generate scripts, images, videos, and add professional voice narration and captions - all in one place.",
  },
  {
    question: "How does video generation work?",
    answer:
      "The process is simple: enter a description or prompt, choose a visual style, and our AI generates an image or video for you. You can also upload your own image as a base. The entire process takes just a few minutes.",
  },
  {
    question: "Which social media platforms are supported?",
    answer:
      "We support all popular platforms: TikTok, Instagram Reels, YouTube Shorts, Facebook, and Twitter/X. We automatically adjust the format and aspect ratio to meet each platform's requirements.",
  },
  {
    question: "Can I use my own images?",
    answer:
      "Yes! You can upload your own photos and images to use as a base for generating videos. This is a great way to animate products, portraits, or marketing graphics.",
  },
  {
    question: "How do captions and voice narration work?",
    answer:
      "We use ElevenLabs technology to generate realistic voice narration. You can choose from many voices and languages. Captions are automatically synchronized with the audio and fully customizable.",
  },
  {
    question: "How much does the platform cost?",
    answer:
      "We offer flexible pricing plans tailored to your needs. The Starter plan is ideal for beginners, Creator for active users, and Business for teams and agencies. Check the pricing section above.",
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
            Frequently Asked Questions
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Find answers to the most common questions about cliply.pro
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
            Didn't find what you were looking for?{" "}
            <button
              onClick={() => {
                const feedbackBtn = document.querySelector('[aria-label="Send feedback"]') as HTMLButtonElement;
                if (feedbackBtn) feedbackBtn.click();
              }}
              className="text-primary hover:underline font-medium"
            >
              Contact us
            </button>
          </p>
        </div>
      </div>
    </section>
  );
};