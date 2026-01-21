import { Play } from "lucide-react";

const footerLinks = {
  Product: ["Features", "Pricing", "Integrations", "API"],
  Resources: ["Documentation", "Tutorials", "Blog", "Support"],
  Company: ["About", "Careers", "Press", "Contact"],
  Legal: ["Privacy", "Terms", "Security", "Cookies"],
};

export const Footer = () => {
  return (
    <footer className="relative border-t border-border bg-card/30">
      <div className="container mx-auto px-4 py-16">
        <div className="grid gap-12 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <a href="/" className="flex items-center gap-2 mb-4">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent to-secondary">
                <Play className="h-5 w-5 fill-primary-foreground text-primary-foreground" />
              </div>
              <span className="font-heading text-xl font-bold text-foreground">
                cliply<span className="text-primary">.pro</span>
              </span>
            </a>
            <p className="text-muted-foreground max-w-xs mb-6">
              AI-powered video creation platform for modern content creators. Generate scripts, images, and optimize for any social platform.
            </p>
            <div className="flex gap-4">
              {["Twitter", "LinkedIn", "YouTube", "Instagram"].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-all hover:bg-primary hover:text-primary-foreground"
                >
                  <span className="sr-only">{social}</span>
                  <div className="h-4 w-4 rounded-sm bg-current" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-heading font-semibold text-foreground mb-4">
                {category}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © 2024 cliply.pro. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground">
            Built with AI for creators, by creators.
          </p>
        </div>
      </div>
    </footer>
  );
};
