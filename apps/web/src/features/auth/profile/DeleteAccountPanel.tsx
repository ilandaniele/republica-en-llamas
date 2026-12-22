import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { deleteAccount } from '../deleteAccount.js';
import { recoveryStatusQuery } from '../recovery.js';

interface DeleteAccountPanelProps {
  userId: string;
  email: string;
  onDeleted: () => Promise<void>;
}

export function DeleteAccountPanel({ userId, email, onDeleted }: DeleteAccountPanelProps) {
  const { t } = useTranslation();
  const { data: status } = useQuery(recoveryStatusQuery(userId));
  const [open, setOpen] = useState(false);
  const [proof, setProof] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleId = useId();
  const proofId = useId();
  const errorId = useId();
  const proofRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) proofRef.current?.focus();
  }, [open]);

  if (!status) return null;
  const { hasPassword } = status;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError(null);
    const failure = await deleteAccount(proof, hasPassword);
    if (!failure) return onDeleted();
    setError(t(failure));
    setPending(false);
  };

  const close = () => {
    setOpen(false);
    setProof('');
    setError(null);
  };

  return (
    <section className="pixel-border mt-6 bg-navy-800 p-6" aria-labelledby={titleId}>
      <h2 id={titleId} className="mb-1 font-serif text-lg font-bold text-smoke-100">
        {t('deleteAccount.title')}
      </h2>
      <p className="mb-3 font-mono text-xs text-smoke-400">{t('deleteAccount.intro')}</p>
      {open ? (
        <form onSubmit={(event) => void submit(event)}>
          <p className="mb-4 font-mono text-xs text-smoke-400">{t('deleteAccount.purchase')}</p>
          <label htmlFor={proofId} className="mb-2 block break-words font-mono text-xs text-smoke-100">
            {hasPassword ? t('deleteAccount.password') : t('deleteAccount.email', { email })}
          </label>
          <input
            id={proofId}
            ref={proofRef}
            type={hasPassword ? 'password' : 'email'}
            value={proof}
            onChange={(event) => setProof(event.target.value)}
            autoComplete={hasPassword ? 'current-password' : 'off'}
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={320}
            aria-invalid={error !== null}
            aria-describedby={errorId}
            className="mb-3 min-h-[44px] w-full rounded border border-navy-500 bg-navy-900 px-3 py-2 font-mono text-base text-smoke-100 focus:border-gold-500 focus:outline-none"
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={pending || proof === ''}
              className="pixel-border-crisis min-h-[44px] flex-1 px-4 py-2 font-mono text-sm text-smoke-100 disabled:opacity-50"
            >
              {t(pending ? 'deleteAccount.pending' : 'deleteAccount.confirm')}
            </button>
            <button
              type="button"
              onClick={close}
              disabled={pending}
              className="min-h-[44px] flex-1 rounded border border-navy-500 bg-navy-700 px-4 py-2 font-mono text-sm text-smoke-300 hover:bg-navy-600"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-[44px] font-mono text-xs text-crimson-400 underline underline-offset-4"
        >
          {t('deleteAccount.open')}
        </button>
      )}
      <p id={errorId} role="status" className="mt-2 font-mono text-xs text-crimson-400">
        {error}
      </p>
    </section>
  );
}
