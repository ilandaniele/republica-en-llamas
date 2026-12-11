import { useState } from 'react';
import type { FormEvent } from 'react';
import { STORE_URL } from '../../../lib/store.js';

interface RedeemCodeFormProps {
  onRedeem: (code: string) => Promise<string | null>;
}

export function RedeemCodeForm({ onRedeem }: RedeemCodeFormProps) {
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [redeemed, setRedeemed] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setPending(true);
    setRedeemed(false);
    const failure = await onRedeem(code);
    setPending(false);
    setError(failure);
    if (!failure) {
      setRedeemed(true);
      setCode('');
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="pixel-border mb-6 bg-navy-800 p-6">
      <h2 className="mb-1 font-serif text-lg font-bold text-smoke-100">Canjear código</h2>
      <p className="mb-3 font-mono text-xs text-smoke-500">
        Ingresá el código que recibiste al comprar.{' '}
        <a href={STORE_URL} target="_blank" rel="noreferrer" className="text-gold-400 underline">
          Comprar Acceso Total
        </a>
      </p>
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(event) => setCode(event.target.value)}
          aria-label="Código de canje"
          placeholder="RLL-XXXX-XXXX-XXXX"
          autoComplete="off"
          spellCheck={false}
          maxLength={40}
          className="min-w-0 flex-1 rounded border border-navy-500 bg-navy-900 px-3 py-2 font-mono text-sm uppercase text-smoke-100 focus:border-gold-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending || code.trim() === ''}
          className="shrink-0 rounded border border-gold-500 bg-navy-700 px-4 py-2 font-mono text-xs text-gold-400 transition-colors hover:bg-navy-600 disabled:opacity-50"
        >
          {pending ? 'Canjeando…' : 'Canjear'}
        </button>
      </div>
      <p role="status" className="mt-2 font-mono text-xs">
        {error && <span className="text-crimson-400">{error}</span>}
        {redeemed && <span className="text-gold-400">¡Listo! Ya tenés el contenido desbloqueado.</span>}
      </p>
    </form>
  );
}
