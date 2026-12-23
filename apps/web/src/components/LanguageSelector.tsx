import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Language } from '@republica/game-engine';
import { changeLanguage } from '../lib/i18n.js';
import { useGameStore } from '../stores/gameStore.js';

const LANGUAGES: { id: Language; name: string }[] = [
  { id: 'es', name: 'Español' },
  { id: 'en', name: 'English' },
];

export function LanguageSelector() {
  const { t, i18n } = useTranslation();
  const setLanguage = useGameStore((s) => s.setLanguage);
  const [failed, setFailed] = useState(false);

  const choose = async (language: Language) => {
    setFailed(false);
    try {
      if (await changeLanguage(language)) setLanguage(language);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div>
      <div role="group" aria-label={t('language.label')} className="language-switch">
        {LANGUAGES.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            lang={id}
            aria-label={name}
            aria-pressed={i18n.language === id}
            onClick={() => void choose(id)}
          >
            {id}
          </button>
        ))}
      </div>
      {failed && (
        <p role="alert" className="mt-1 text-sm text-crimson-300">
          {t('language.failed')}
        </p>
      )}
    </div>
  );
}
