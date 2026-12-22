import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth.js';
import { isOfflineMode } from '../../lib/api.js';
import { translateAuthError } from '../../lib/auth.js';
import { useGameStore } from '../../stores/gameStore.js';
import { GoogleSignIn } from './GoogleSignIn.js';
import { useAuthDestination } from './useAuthDestination.js';
import { OfflineNotice } from './OfflineNotice.js';
import { SiteFooter } from '../../components/SiteFooter.js';

export default function LoginScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { routeState, continueAfterAuth } = useAuthDestination();
  const { signIn } = useAuth();
  const setUserId = useGameStore((s) => s.setUserId);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError(t('auth.error.missingCredentials'));
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { data, error: err } = await signIn(email, password, rememberMe);
      if (err) {
        setError(translateAuthError(err.message ?? ''));
        return;
      }
      setUserId(data.user.id);
      await continueAfterAuth(data.user.id);
    } catch {
      setError(t('auth.error.unexpected'));
    } finally {
      setLoading(false);
    }
  };

  if (isOfflineMode) return <OfflineNotice onPlayOffline={() => navigate('/')} />;

  return (
    <m.div
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex min-h-screen flex-col items-center justify-center p-6"
    >
      <div className="w-full max-w-md">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex min-h-[44px] min-w-[44px] items-center gap-1 text-base text-smoke-500 hover:text-smoke-300"
        >
          ← {t('common.back')}
        </button>
        <h1 className="mb-2 text-4xl font-bold text-smoke-100">{t('auth.login')}</h1>
        <p className="mb-8 text-base text-smoke-400">{t('auth.loginSubtitle')}</p>

        <GoogleSignIn dividerLabel={t('auth.or')} className="mb-4 space-y-4" />

        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-4"
        >
          <label className="field">
            {t('auth.email')}
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="field-input"
            />
          </label>
          <label className="field">
            {t('auth.password')}
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="field-input"
            />
          </label>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="accent-gold-500"
            />
            <label htmlFor="rememberMe" className="cursor-pointer text-base text-smoke-400">
              {t('auth.rememberMe')}
            </label>
          </div>

          {error && (
            <div role="alert" className="rounded border border-crimson-700 bg-crimson-900/40 px-3 py-2">
              <p className="text-base text-crimson-300">{error}</p>
            </div>
          )}

          <button type="submit" disabled={loading} className="play-button w-full">
            {t(loading ? 'auth.entering' : 'auth.enterAndPlay')}
          </button>
        </form>

        <div className="mt-4 flex justify-between gap-4">
          <button
            onClick={() => navigate('/reset-password')}
            className="text-base text-smoke-400 underline hover:text-smoke-200"
          >
            {t('auth.forgot')}
          </button>
          <button
            onClick={() => navigate('/register', { state: routeState })}
            className="text-base text-gold-400 underline hover:text-gold-300"
          >
            {t('auth.createAccount')} →
          </button>
        </div>
        <SiteFooter />
      </div>
    </m.div>
  );
}
