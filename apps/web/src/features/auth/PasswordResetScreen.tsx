import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { authClient } from '../../lib/auth.js';
import { RecoverWithCodeForm } from './RecoverWithCodeForm.js';
import { MAX_PASSWORD, MIN_PASSWORD, passwordProblem } from './recovery.js';

export default function PasswordResetScreen() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [token] = useState(() => searchParams.get('token'));
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!searchParams.has('token')) return;
    const withoutToken = new URLSearchParams(searchParams);
    withoutToken.delete('token');
    setSearchParams(withoutToken, { replace: true });
  }, [searchParams, setSearchParams]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!token || saving) return;
    const problem = passwordProblem(password, confirmation);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError('');
    try {
      const { error: updateError } = await authClient.resetPassword({ newPassword: password, token });
      if (updateError) {
        setError(t('reset.error.link'));
        return;
      }
      setPassword('');
      setConfirmation('');
      setSaved(true);
    } catch {
      setError(t('reset.error.connection'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg p-6">
      <h1 className="mb-5 text-3xl text-gold-400">{t('reset.title')}</h1>
      {error && (
        <p role="alert" className="mb-4 text-xl text-crimson-300">
          {error}
        </p>
      )}
      {saved ? (
        <p role="status" className="mb-4 text-xl">
          {t('reset.done')}
        </p>
      ) : token ? (
        <form
          onSubmit={(event) => {
            void submit(event);
          }}
          className="space-y-4"
        >
          <p>{t('reset.rule', { min: MIN_PASSWORD })}</p>
          <label className="block">
            {t('reset.newPassword')}
            <input
              type="password"
              autoComplete="new-password"
              minLength={MIN_PASSWORD}
              maxLength={MAX_PASSWORD}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 block w-full border-2 border-celeste-dark bg-navy-800 p-3 text-xl"
            />
          </label>
          <label className="block">
            {t('reset.confirmPassword')}
            <input
              type="password"
              autoComplete="new-password"
              minLength={MIN_PASSWORD}
              maxLength={MAX_PASSWORD}
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              className="mt-2 block w-full border-2 border-celeste-dark bg-navy-800 p-3 text-xl"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gold-400 p-3 text-xl text-navy-900 disabled:opacity-50"
          >
            {t(saving ? 'reset.saving' : 'reset.submit')}
          </button>
        </form>
      ) : (
        <RecoverWithCodeForm onDone={() => setSaved(true)} />
      )}
      <Link to="/login" className="mt-5 inline-block text-xl text-celeste-light">
        {t('reset.backToLogin')}
      </Link>
    </div>
  );
}
