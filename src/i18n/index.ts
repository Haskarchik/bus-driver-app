import { enUS, uk as ukLocale, type Locale } from 'date-fns/locale';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en';
import uk from './locales/uk';

export const LANGUAGES = ['en', 'uk'] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = 'en';

export const LANGUAGE_LABELS: Record<Language, { short: string; native: string }> = {
  en: { short: 'EN', native: 'English' },
  uk: { short: 'UA', native: 'Українська' },
};

const DATE_LOCALES: Record<Language, Locale> = { en: enUS, uk: ukLocale };

export const dateLocale = (lang: string): Locale => DATE_LOCALES[(lang as Language) ?? 'en'] ?? enUS;

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  resources: { en: { translation: en }, uk: { translation: uk } },
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
  returnNull: false,
});

/**
 * Plural suffix picker. Hermes does not ship Intl.PluralRules on every platform,
 * so we resolve "one/other" ourselves (Ukrainian: 1, 21, 31… → one).
 */
export function pluralKey<B extends string>(
  base: B,
  n: number,
  lang: string = i18n.language,
): `${B}_one` | `${B}_other` {
  const one = lang === 'uk' ? n % 10 === 1 && n % 100 !== 11 : n === 1;
  return one ? `${base}_one` : `${base}_other`;
}

export default i18n;
