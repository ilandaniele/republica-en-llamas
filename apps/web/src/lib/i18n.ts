import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { Language } from '@republica/game-engine';
import { browserStorage } from './browserStorage.js';

const NAMESPACE = 'translation';
const APP_TITLE: Record<Language, string> = { es: 'República en Llamas', en: 'Republic in Flames' };

// Each language is its own chunk; only the active one and the Spanish fallback are downloaded, behind the
// few texts of the screens outside a game: the front page never waits for thousands of cards.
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

let frontTexts: Promise<void> | null = null;
let gameTexts: Promise<unknown> | null = null;

/** Every text of the game. After a failed download, the next call tries again. */
export function loadGameTexts(): Promise<unknown> {
  const languages: Language[] = storedLanguage() === 'en' ? ['es', 'en'] : ['es'];
  gameTexts ??= Promise.all(
    languages.map(async (language) => {
      const [texts] = await Promise.all([loadBundle(language), frontTexts]);
      i18n.addResourceBundle(language, NAMESPACE, texts);
    }),
  ).catch((error: unknown) => {
    gameTexts = null;
    throw error;
  });
  return gameTexts;
}

async function startWithFrontTexts() {
  const lng = storedLanguage();
  requestedLanguage = lng;
  const { FRONT_ES, FRONT_EN } = await import('@republica/game-engine/i18n/front');
  await i18n.use(initReactI18next).init({
    resources: {
      es: { [NAMESPACE]: { ...FRONT_ES, 'app.title': APP_TITLE.es } },
      ...(lng === 'en' && { en: { [NAMESPACE]: { ...FRONT_EN, 'app.title': APP_TITLE.en } } }),
    },
    lng,
    fallbackLng: 'es',
    interpolation: { escapeValue: false },
    react: { bindI18nStore: 'added' },
  });
  document.documentElement.lang = lng;
}

/** Enough to show the screens outside a game. */
export function initFrontTexts(): Promise<void> {
  gameTexts = null;
  frontTexts = startWithFrontTexts();
  return frontTexts;
}

export async function initI18n() {
  await initFrontTexts();
  await loadGameTexts();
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
