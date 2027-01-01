import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../../lib/api.js';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../../lib/passwordRules.js';
import { passwordProblem, recoverPassword } from './recovery.js';

const RECOVERY_ERROR_KEYS: Record<number, string> = {
  400: 'reset.error.code',
  429: 'auth.error.tooManyRequests',
};

/** Resets a forgotten password with the account's email and its recovery code. */
export function RecoverWithCodeForm({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const problem = passwordProblem(password, confirmation);
    if (problem) return setError(problem);
    setSaving(true);
    setError('');
    try {
      await recoverPassword(email, code, password);
      onDone();
    } catch (failure) {
      const key = failure instanceof ApiError ? RECOVERY_ERROR_KEYS[failure.status] : undefined;
      setError(t(key ?? 'reset.error.connection'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-4">
      <p>{t('reset.codeIntro')}</p>
      {error && (
        <p role="alert" className="text-xl text-crimson-300">
          {error}
        </p>
      )}
      <label className="field">
        {t('reset.mail')}
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field-input"
        />
      </label>
      <label className="field">
        {t('recovery.title')}
        <input
          autoComplete="off"
          spellCheck={false}
          required
          maxLength={40}
          placeholder="REC-XXXX-XXXX-XXXX-XXXX-XXXX"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className="field-input uppercase"
        />
      </label>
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
        {t(saving ? 'reset.saving' : 'reset.submitCode')}
      </button>
    </form>
  );
}
