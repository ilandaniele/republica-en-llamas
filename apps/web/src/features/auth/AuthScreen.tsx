import React from 'react';
import { useNavigate } from 'react-router';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { isOfflineMode } from '../../lib/api.js';
import { DIFFICULTIES } from '../../lib/difficulties.js';
import { useGameStore } from '../../stores/gameStore.js';
import type { Difficulty } from '@republica/game-engine';
import { GoogleSignIn } from './GoogleSignIn.js';

export default function AuthScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const startNewGame = useGameStore((s) => s.startNewGame);
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<Difficulty>('normal');

  const handleGuest = () => {
    void startNewGame(selectedDifficulty).then(() => navigate('/president'));
  };

  return (
    <m.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex min-h-screen flex-col items-center justify-center p-6"
    >
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-10 text-center">
          <h1 className="mb-2 font-serif text-5xl font-black leading-none text-smoke-100">
            <span className="text-crimson-400">República</span>
            <br />
            <span className="text-gold-400">en Llamas</span>
          </h1>
          <p className="mt-2 font-mono text-sm uppercase tracking-wider text-smoke-400">
            {t('home.tagline')}
          </p>
        </div>

        {/* Difficulty selector */}
        <div className="mb-6">
          <p className="mb-3 text-center font-mono text-xs uppercase tracking-widest text-smoke-400">
            {t('difficulty.label')}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                onClick={() => setSelectedDifficulty(d.id)}
                aria-pressed={selectedDifficulty === d.id}
                className={`rounded-lg border-2 p-3 text-left text-xs transition-colors ${d.color} ${
                  selectedDifficulty === d.id
                    ? 'bg-navy-700 ring-2 ring-gold-400'
                    : 'border-navy-600 bg-navy-800'
                }`}
              >
                <div className="font-serif font-bold text-smoke-100">{t(`difficulty.${d.id}.name`)}</div>
                <div className="mt-0.5 text-sm italic text-smoke-500">{t(`difficulty.${d.id}.flavor`)}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Auth buttons */}
        <div className="space-y-3">
          {!isOfflineMode ? (
            <>
              <GoogleSignIn dividerLabel={t('auth.or')} className="space-y-3" />

              <m.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/register', { state: { difficulty: selectedDifficulty } })}
                className="w-full rounded-lg bg-crimson-600 px-8 py-4 font-serif text-xl font-bold uppercase tracking-wider text-smoke-100 shadow-lg transition-colors hover:bg-crimson-500"
              >
                {t('auth.createAccount')}
              </m.button>
              <m.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/login', { state: { difficulty: selectedDifficulty } })}
                className="w-full rounded-lg border border-gold-600 bg-navy-700 px-8 py-3 font-serif font-bold text-gold-400 transition-colors hover:bg-navy-600"
              >
                {t('auth.login')}
              </m.button>
              <button
                onClick={handleGuest}
                className="w-full py-2 font-mono text-sm text-smoke-500 transition-colors hover:text-smoke-300"
              >
                {t('auth.playWithoutAccount')} →{' '}
                <span className="text-xs text-smoke-400">{t('auth.notSaved')}</span>
              </button>
            </>
          ) : (
            <>
              <div className="bg-gold-900/30 border-gold-700 mb-2 rounded-lg border p-3 font-mono text-xs text-gold-300">
                ⚠ {t('offline.banner')}
              </div>
              <m.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleGuest}
                className="w-full rounded-lg bg-crimson-600 px-8 py-4 font-serif text-xl font-bold uppercase tracking-wider text-smoke-100 shadow-lg transition-colors hover:bg-crimson-500"
              >
                {t('home.newGame')}
              </m.button>
            </>
          )}
        </div>

        <p className="mt-8 text-center font-mono text-xs text-smoke-400">v0.4.0 — República en Llamas</p>
      </div>
    </m.div>
  );
}
