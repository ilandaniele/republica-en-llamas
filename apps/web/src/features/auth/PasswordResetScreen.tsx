import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { authClient } from '../../lib/auth.js';
import { AuthLayout } from './AuthLayout.js';
import { RecoverWithCodeForm } from './RecoverWithCodeForm.js';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../../lib/passwordRules.js';
import { passwordProblem } from './recovery.js';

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
    <AuthLayout>
      <h1 className="mb-5 text-[40px] leading-none">{t('reset.title')}</h1>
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
          <p>{t('reset.rule', { min: MIN_PASSWORD_LENGTH })}</p>
          <label className="field">
            {t('reset.newPassword')}
            <input
              type="password"
              autoComplete="new-password"
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={MAX_PASSWORD_LENGTH}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field-input"
            />
          </label>
          <label className="field">
            {t('reset.confirmPassword')}
            <input
              type="password"
              autoComplete="new-password"
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={MAX_PASSWORD_LENGTH}
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              className="field-input"
            />
          </label>
          <button type="submit" disabled={saving} className="play-button w-full">
            {t(saving ? 'reset.saving' : 'reset.submit')}
          </button>
        </form>
      ) : (
        <RecoverWithCodeForm onDone={() => setSaved(true)} />
      )}
      <Link to="/login" className="mt-5 inline-flex min-h-[44px] items-center text-xl text-celeste-light">
        {t('reset.backToLogin')}
      </Link>
    </AuthLayout>
  );
}
