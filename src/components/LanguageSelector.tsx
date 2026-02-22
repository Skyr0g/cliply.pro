import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { LANGUAGES } from '@/i18n';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const LanguageSelector = ({ variant = 'navbar' }: { variant?: 'navbar' | 'settings' }) => {
  const { i18n } = useTranslation();

  const currentLang = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];

  return (
    <Popover>
      <PopoverTrigger asChild>
        {variant === 'navbar' ? (
          <button className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground hover:bg-muted/50">
            <Globe className="h-4 w-4" />
            <span className="hidden sm:inline">{currentLang.label}</span>
          </button>
        ) : (
          <Button variant="outline" className="w-full justify-between gap-2">
            <span className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              {currentLang.flag} {currentLang.label}
            </span>
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-48 p-1" align="end">
        <div className="grid gap-0.5">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => i18n.changeLanguage(lang.code)}
              className={cn(
                'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted w-full text-left',
                i18n.language === lang.code && 'bg-primary/10 text-primary font-medium'
              )}
            >
              <span>{lang.code === 'en' ? <span className="inline-flex items-center justify-center w-[1.4em] h-[1.1em] rounded-sm bg-blue-600 text-[0.6em] font-bold text-white leading-none select-none">EN</span> : lang.flag}</span>
              <span>{lang.fullLabel}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};
