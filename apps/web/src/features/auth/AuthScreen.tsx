import React from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { isOfflineMode } from '../../lib/api.js';
import { DIFFICULTIES } from '../../lib/difficulties.js';
import { useGameStore } from '../../stores/gameStore.js';
import type { Difficulty } from '@republica/game-engine';
import { AuthLayout } from './AuthLayout.js';
import { GoogleSignIn } from './GoogleSignIn.js';
import { Icon } from '../../components/Icon.js';

export default function AuthScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const startNewGame = useGameStore((s) => s.startNewGame);
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<Difficulty>('normal');

  const handleGuest = () => {
    void startNewGame(selectedDifficulty).then(() => navigate('/president'));
  };

  return (
    <AuthLayout>
      {/* Logo */}
      <div className="mb-8">
        <h1 className="mb-3 text-[44px] leading-none">República en Llamas</h1>
        <p className="mt-2 text-sm text-smoke-400">{t('home.tagline')}</p>
      </div>

      {/* Difficulty selector */}
      <div className="mb-6">
        <p className="mb-3 text-base text-smoke-400">{t('difficulty.label')}</p>
        <div className="grid grid-cols-2 gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDifficulty(d.id)}
              aria-pressed={selectedDifficulty === d.id}
              className={`rounded-lg border p-3 text-left text-base transition-colors ${d.color} ${
                selectedDifficulty === d.id
                  ? 'bg-navy-700 ring-2 ring-gold-400'
                  : 'border-navy-600 bg-navy-800'
              }`}
            >
              <div className="font-serif font-bold text-smoke-100">{t(`difficulty.${d.id}.name`)}</div>
              <div className="mt-0.5 text-sm text-smoke-500">{t(`difficulty.${d.id}.flavor`)}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Auth buttons */}
      <div className="space-y-3">
        {!isOfflineMode ? (
          <>
            <GoogleSignIn dividerLabel={t('auth.or')} className="space-y-3" />

            <button
              onClick={() => navigate('/register', { state: { difficulty: selectedDifficulty } })}
              className="play-button w-full"
            >
              {t('auth.createAccount')}
            </button>
            <button
              onClick={() => navigate('/login', { state: { difficulty: selectedDifficulty } })}
              className="w-full rounded-lg border border-gold-600 bg-navy-700 px-8 py-3 font-serif font-bold text-gold-400 transition-colors hover:bg-navy-600"
            >
              {t('auth.login')}
            </button>
            <button
              onClick={handleGuest}
              className="min-h-[44px] w-full py-2 text-base text-smoke-300 transition-colors hover:text-smoke-100"
            >
              {t('auth.playWithoutAccount')}{' '}
              <span className="text-sm text-smoke-400">{t('auth.notSaved')}</span>
            </button>
          </>
        ) : (
          <>
            <div className="bg-gold-900/30 border-gold-700 mb-2 rounded-lg border p-3 text-base text-gold-300">
              <Icon name="alert" /> {t('offline.banner')}
            </div>
            <button onClick={handleGuest} className="play-button w-full">
              {t('home.newGame')}
            </button>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
