import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { Language } from '@republica/game-engine';
import { browserStorage } from './browserStorage.js';

const NAMESPACE = 'translation';
const APP_TITLE: Record<Language, string> = { es: 'República en Llamas', en: 'Republic in Flames' };

// Each language is its own chunk; only the active one and the Spanish fallback are downloaded.
const loadTranslations: Record<Language, () => Promise<Record<string, string>>> = {
  es: () => import('@republica/game-engine/i18n/es').then((m) => m.es),
  en: () => import('@republica/game-engine/i18n/en').then((m) => m.en),
};

let requestedLanguage: Language = 'es';

async function loadBundle(language: Language) {
  return { ...(await loadTranslations[language]()), 'app.title': APP_TITLE[language] };
}

export function storedLanguage(): Language {
  return browserStorage.getItem('language') === 'en' ? 'en' : 'es';
}

export async function initI18n() {
  const lng = storedLanguage();
  requestedLanguage = lng;
  const [es, en] = await Promise.all([loadBundle('es'), lng === 'en' ? loadBundle('en') : null]);
  await i18n.use(initReactI18next).init({
    resources: { es: { [NAMESPACE]: es }, ...(en ? { en: { [NAMESPACE]: en } } : {}) },
    lng,
    fallbackLng: 'es',
    interpolation: { escapeValue: false },
  });
  document.documentElement.lang = lng;
}

/** Resolves to false when a later choice replaced this one while its texts were loading. */
export async function changeLanguage(language: Language): Promise<boolean> {
  requestedLanguage = language;
  if (!i18n.hasResourceBundle(language, NAMESPACE))
    i18n.addResourceBundle(language, NAMESPACE, await loadBundle(language));
  if (requestedLanguage !== language) return false;
  await i18n.changeLanguage(language);
  document.documentElement.lang = language;
  return true;
}

export default i18n;
export { i18n };
