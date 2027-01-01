import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../../../lib/api.js';
import { createRecoveryCode, recoveryStatusQuery } from '../recovery.js';
import { currentLocale } from '../../../lib/locale.js';
import { ProofField } from './ProofField.js';

const FAILURES: Record<number, string> = {
  403: 'deleteAccount.error.wrongPassword',
  429: 'auth.error.tooManyRequests',
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat(currentLocale(), { dateStyle: 'medium' }).format(new Date(date));
}

/** Lets a password account make the one-time code that resets its password without email. */
export function RecoveryCodePanel({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: status } = useQuery(recoveryStatusQuery(userId));
  const [code, setCode] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [password, setPassword] = useState('');
  const errorId = useId();

  if (!status?.hasPassword) return null;

  const generate = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    setCopied(false);
    try {
      setCode(await createRecoveryCode(password));
      setPassword('');
      void queryClient.invalidateQueries({ queryKey: recoveryStatusQuery(userId).queryKey });
    } catch (failure) {
      const status = failure instanceof ApiError ? failure.status : 0;
      setError(t(FAILURES[status] ?? 'recovery.failed'));
    } finally {
      setPending(false);
    }
  };

  const copy = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code).catch(() => undefined);
    setCopied(true);
  };

  return (
    <section className="pixel-border mb-6 bg-navy-800 p-6" aria-labelledby="recovery-title">
      <h2 id="recovery-title" className="mb-1 text-2xl text-smoke-100">
        {t('recovery.title')}
      </h2>
      <p className="mb-3 text-base text-smoke-300">{t('recovery.intro')}</p>
      {code ? (
        <div className="mb-3 rounded-lg border border-gold-500 bg-navy-900 p-3">
          <p className="mb-2 text-base text-gold-400">{t('recovery.saveNow')}</p>
          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 break-all text-base text-smoke-100">{code}</code>
            <button
              type="button"
              onClick={() => void copy()}
              className="shrink-0 rounded-lg border border-navy-500 px-3 py-1 text-base text-smoke-300 hover:border-gold-500"
            >
              {t(copied ? 'recovery.copied' : 'recovery.copy')}
            </button>
          </div>
        </div>
      ) : (
        <p className="mb-3 text-base text-smoke-300">
          {status.createdAt
            ? t('recovery.activeSince', { date: formatDate(status.createdAt) })
            : t('recovery.none')}
        </p>
      )}
      <form onSubmit={(event) => void generate(event)}>
        <ProofField
          label={t('recovery.password')}
          isPassword
          value={password}
          onChange={setPassword}
          isWrong={error !== null}
          errorId={errorId}
        />
        <button
          type="submit"
          disabled={pending || password === ''}
          className="min-h-[44px] rounded-lg border border-gold-500 bg-navy-700 px-4 py-2 text-base text-gold-400 transition-colors hover:bg-navy-600 disabled:opacity-50"
        >
          {t(
            pending
              ? 'recovery.generating'
              : status.createdAt || code
                ? 'recovery.regenerate'
                : 'recovery.generate',
          )}
        </button>
      </form>
      {status.createdAt && !code && <p className="mt-2 text-base text-smoke-300">{t('recovery.replaces')}</p>}
      <p id={errorId} role="status" className="mt-2 text-base text-crimson-400">
        {error}
      </p>
    </section>
  );
}
