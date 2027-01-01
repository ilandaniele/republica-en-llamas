import { useId } from 'react';
import type { Ref } from 'react';

interface ProofFieldProps {
  label: string;
  isPassword: boolean;
  value: string;
  onChange: (value: string) => void;
  isWrong: boolean;
  errorId: string;
  ref?: Ref<HTMLInputElement>;
}

/** Where the owner of an account proves it is theirs before something that cannot be undone. */
export function ProofField({ label, isPassword, value, onChange, isWrong, errorId, ref }: ProofFieldProps) {
  const id = useId();
  return (
    <>
      <label htmlFor={id} className="mb-2 block break-words text-base text-smoke-100">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        type={isPassword ? 'password' : 'email'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={isPassword ? 'current-password' : 'off'}
        autoCapitalize="none"
        spellCheck={false}
        required
        maxLength={320}
        aria-invalid={isWrong}
        aria-describedby={errorId}
        className="mb-3 min-h-[44px] w-full rounded-lg border border-navy-500 bg-navy-900 px-3 py-2 text-base text-smoke-100 focus:border-gold-500 focus:outline-none"
      />
    </>
  );
}
