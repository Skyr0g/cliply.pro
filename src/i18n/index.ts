import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en';
import zh from './locales/zh';
import hi from './locales/hi';
import es from './locales/es';
import fr from './locales/fr';
import ar from './locales/ar';
import bn from './locales/bn';
import pt from './locales/pt';
import ru from './locales/ru';
import ur from './locales/ur';

export const LANGUAGES = [
  { code: 'en', label: 'EN', fullLabel: 'English', flag: '🇺🇸' },
  { code: 'zh', label: '中文', fullLabel: '中文', flag: '🇨🇳' },
  { code: 'hi', label: 'हिन्दी', fullLabel: 'हिन्दी', flag: '🇮🇳' },
  { code: 'es', label: 'Español', fullLabel: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'Français', fullLabel: 'Français', flag: '🇫🇷' },
  { code: 'ar', label: 'العربية', fullLabel: 'العربية', flag: '🇸🇦' },
  { code: 'bn', label: 'বাংলা', fullLabel: 'বাংলা', flag: '🇧🇩' },
  { code: 'pt', label: 'Português', fullLabel: 'Português', flag: '🇧🇷' },
  { code: 'ru', label: 'Русский', fullLabel: 'Русский', flag: '🇷🇺' },
  { code: 'ur', label: 'اردو', fullLabel: 'اردو', flag: '🇵🇰' },
] as const;

export const RTL_LANGUAGES = ['ar', 'ur'];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      zh: { translation: zh },
      hi: { translation: hi },
      es: { translation: es },
      fr: { translation: fr },
      ar: { translation: ar },
      bn: { translation: bn },
      pt: { translation: pt },
      ru: { translation: ru },
      ur: { translation: ur },
    },
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'cliply-language',
    },
  });

// Set document direction based on language
i18n.on('languageChanged', (lng) => {
  const dir = RTL_LANGUAGES.includes(lng) ? 'rtl' : 'ltr';
  document.documentElement.dir = dir;
  document.documentElement.lang = lng;
});

export default i18n;
