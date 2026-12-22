import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../../../lib/api.js';
import { createRecoveryCode, recoveryStatusQuery } from '../recovery.js';

const dateFormat = new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium' });

/** Lets a password account make the one-time code that resets its password without email. */
export function RecoveryCodePanel({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const { data: status } = useQuery(recoveryStatusQuery(userId));
  const [code, setCode] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!status?.hasPassword) return null;

  const generate = async () => {
    setPending(true);
    setError(null);
    setCopied(false);
    try {
      setCode(await createRecoveryCode());
      void queryClient.invalidateQueries({ queryKey: recoveryStatusQuery(userId).queryKey });
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'No se pudo generar el código.');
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
      <h2 id="recovery-title" className="mb-1 font-serif text-lg font-bold text-smoke-100">
        Código de recuperación
      </h2>
      <p className="mb-3 font-mono text-xs text-smoke-500">
        Si olvidás tu contraseña, con tu mail y este código podés poner una nueva. Sirve una sola vez.
      </p>
      {code ? (
        <div className="mb-3 rounded border border-gold-500 bg-navy-900 p-3">
          <p className="mb-2 font-mono text-xs text-gold-400">
            Guardalo ahora en un lugar seguro: no lo vas a poder ver de nuevo.
          </p>
          <div className="flex items-center gap-2">
            <code className="min-w-0 flex-1 break-all font-mono text-sm text-smoke-100">{code}</code>
            <button
              type="button"
              onClick={() => void copy()}
              className="shrink-0 rounded border border-navy-500 px-3 py-1 font-mono text-xs text-smoke-300 hover:border-gold-500"
            >
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>
      ) : (
        <p className="mb-3 font-mono text-xs text-smoke-400">
          {status.createdAt
            ? `Tenés un código activo desde el ${dateFormat.format(new Date(status.createdAt))}.`
            : 'Todavía no generaste un código.'}
        </p>
      )}
      <button
        type="button"
        onClick={() => void generate()}
        disabled={pending}
        className="rounded border border-gold-500 bg-navy-700 px-4 py-2 font-mono text-xs text-gold-400 transition-colors hover:bg-navy-600 disabled:opacity-50"
      >
        {pending ? 'Generando…' : status.createdAt || code ? 'Generar uno nuevo' : 'Generar código'}
      </button>
      {status.createdAt && !code && (
        <p className="mt-2 font-mono text-xs text-smoke-500">Generar uno nuevo anula el anterior.</p>
      )}
      <p role="status" className="mt-2 font-mono text-xs text-crimson-400">
        {error}
      </p>
    </section>
  );
}
