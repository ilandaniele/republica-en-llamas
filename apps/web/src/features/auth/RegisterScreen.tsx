import React, { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth.js';
import { MIN_USERNAME_LENGTH, useUsernameAvailability } from './useUsernameAvailability.js';
import { isOfflineMode } from '../../lib/api.js';
import { translateAuthError } from '../../lib/auth.js';
import { useGameStore } from '../../stores/gameStore.js';
import { GoogleSignIn } from './GoogleSignIn.js';
import { useAuthDestination } from './useAuthDestination.js';
import { OfflineNotice } from './OfflineNotice.js';
import { SiteFooter } from '../../components/SiteFooter.js';
import { UsernameField } from './register/UsernameField.js';
import { PasswordField } from './register/PasswordField.js';
import { validateRegistration } from './register/validateRegistration.js';

export default function RegisterScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { routeState, continueAfterAuth } = useAuthDestination();
  const { signUp } = useAuth();
  const setUserId = useGameStore((s) => s.setUserId);

  const emailId = useId();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const { available: usernameAvailable, checking: checkingUsername } = useUsernameAvailability(username);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdUserId, setCreatedUserId] = useState<string | null>(null);
  const accountCreated = createdUserId !== null;

  const goToLogin = () => navigate('/login', { state: routeState });

  const register = async () => {
    const result = await signUp(email, password, username);
    if (result.error) {
      setError(translateAuthError(result.error.message ?? ''));
      return;
    }
    const userId = result.data.user.id;
    setUserId(userId);
    if (result.usernameError) {
      setCreatedUserId(userId);
      setError(translateAuthError(result.usernameError));
      return;
    }
    await continueAfterAuth(userId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (createdUserId) {
      await continueAfterAuth(createdUserId);
      return;
    }
    const validationError = validateRegistration({ username, password, usernameAvailable });
    setError(validationError ?? '');
    if (validationError) return;
    setLoading(true);
    try {
      await register();
    } catch {
      setError(t('auth.error.unexpected'));
    } finally {
      setLoading(false);
    }
  };

  if (isOfflineMode) return <OfflineNotice onPlayOffline={() => navigate('/')} />;

  return (
    <m.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex min-h-screen flex-col items-center justify-center p-6"
    >
      <div className="w-full max-w-md">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex min-h-[44px] min-w-[44px] items-center gap-1 font-mono text-xs text-smoke-500 hover:text-smoke-300"
        >
          ← {t('common.back')}
        </button>
        <h1 className="mb-2 font-serif text-3xl font-bold text-smoke-100">{t('auth.createAccount')}</h1>
        <p className="mb-6 font-mono text-xs text-smoke-400">{t('auth.registerSubtitle')}</p>

        <GoogleSignIn dividerLabel={t('auth.orWithEmail')} className="mb-4 space-y-4" />

        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-4"
        >
          <UsernameField
            value={username}
            onChange={setUsername}
            available={usernameAvailable}
            checking={checkingUsername}
          />
          <div>
            <label htmlFor={emailId} className="sr-only">
              {t('auth.email')}
            </label>
            <input
              id={emailId}
              type="email"
              autoComplete="email"
              placeholder={t('auth.email')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-navy-600 bg-navy-800 px-4 py-3 font-mono text-sm text-smoke-100 focus:border-gold-500"
            />
          </div>
          <PasswordField value={password} onChange={setPassword} />

          {error && (
            <div role="alert" className="rounded border border-crimson-700 bg-crimson-900/40 px-3 py-2">
              <p className="font-mono text-xs text-crimson-300">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={
              loading ||
              (!accountCreated && (usernameAvailable === false || username.length < MIN_USERNAME_LENGTH))
            }
            className="w-full rounded-lg bg-crimson-600 px-6 py-3 font-serif font-bold uppercase tracking-wider text-smoke-100 transition-colors hover:bg-crimson-500 disabled:opacity-50"
          >
            {t(accountCreated ? 'auth.continue' : loading ? 'auth.registering' : 'auth.registerAndPlay')}
          </button>
        </form>

        <p className="mt-6 text-center font-mono text-xs text-smoke-500">
          {t('auth.haveAccount')}{' '}
          <button onClick={goToLogin} className="text-gold-400 underline hover:text-gold-300">
            {t('auth.goToLogin')}
          </button>
        </p>
        <SiteFooter />
      </div>
    </m.div>
  );
}
