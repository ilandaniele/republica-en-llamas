import { useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError } from '../../lib/api.js';
import { MAX_PASSWORD, MIN_PASSWORD, passwordProblem, recoverPassword } from './recovery.js';

const FIELD = 'mt-2 block w-full border-2 border-celeste-dark bg-navy-800 p-3 text-xl';

/** Resets a forgotten password with the account's email and its recovery code. */
export function RecoverWithCodeForm({ onDone }: { onDone: () => void }) {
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
      setError(
        failure instanceof ApiError
          ? `${failure.message}.`
          : 'No se pudo completar la operación. Revisá tu conexión e intentá nuevamente.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-4">
      <p>
        Ingresá el mail de tu cuenta y el código de recuperación que generaste en tu perfil. Si entrás con
        Google, no necesitás contraseña.
      </p>
      {error && (
        <p role="alert" className="text-xl text-crimson-300">
          {error}
        </p>
      )}
      <label className="block">
        Mail
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={FIELD}
        />
      </label>
      <label className="block">
        Código de recuperación
        <input
          autoComplete="off"
          spellCheck={false}
          required
          maxLength={40}
          placeholder="REC-XXXX-XXXX-XXXX-XXXX-XXXX"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className={`${FIELD} font-mono uppercase`}
        />
      </label>
      <label className="block">
        Nueva contraseña
        <input
          type="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD}
          maxLength={MAX_PASSWORD}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={FIELD}
        />
      </label>
      <label className="block">
        Confirmar contraseña
        <input
          type="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD}
          maxLength={MAX_PASSWORD}
          required
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          className={FIELD}
        />
      </label>
      <button
        type="submit"
        disabled={saving}
        className="w-full bg-gold-400 p-3 text-xl text-navy-900 disabled:opacity-50"
      >
        {saving ? 'Actualizando...' : 'Cambiar contraseña'}
      </button>
    </form>
  );
}
