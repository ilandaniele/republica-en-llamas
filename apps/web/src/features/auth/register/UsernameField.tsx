import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { MIN_USERNAME_LENGTH } from '../useUsernameAvailability.js';
import { usernameFormatError } from './validateRegistration.js';

interface UsernameFieldProps {
  value: string;
  onChange: (value: string) => void;
  available: boolean | null;
  checking: boolean;
}

function availabilityIndicator(checking: boolean, available: boolean | null) {
  if (checking) return { className: 'text-smoke-500', symbol: '...', textKey: 'auth.username.checking' };
  if (available) return { className: 'text-emerald-400', symbol: '✓', textKey: 'auth.username.available' };
  return { className: 'text-crimson-400', symbol: '✗', textKey: 'auth.username.unavailable' };
}

export function UsernameField({ value, onChange, available, checking }: UsernameFieldProps) {
  const { t } = useTranslation();
  const inputId = useId();
  const statusId = useId();
  const indicator = availabilityIndicator(checking, available);
  const showStatus = value.length >= MIN_USERNAME_LENGTH;
  const isInvalid = showStatus && !checking && !available;
  const hint = isInvalid ? (usernameFormatError(value) ?? t('auth.error.usernameTaken')) : null;
  return (
    <div className="relative">
      <label htmlFor={inputId} className="sr-only">
        {t('auth.username')}
      </label>
      <input
        id={inputId}
        type="text"
        autoComplete="nickname"
        placeholder={t('auth.usernameHint')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={isInvalid}
        aria-describedby={statusId}
        className="w-full rounded-lg border border-navy-600 bg-navy-800 px-4 py-3 pr-8 font-mono text-sm text-smoke-100 focus:border-gold-500"
      />
      <span
        id={statusId}
        aria-live="polite"
        className={`absolute right-3 top-3.5 text-xs ${indicator.className}`}
      >
        {showStatus && (
          <>
            <span aria-hidden="true">{indicator.symbol}</span>
            <span className="sr-only">{t(indicator.textKey)}</span>
          </>
        )}
      </span>
      {hint && <p className="mt-1 font-mono text-xs text-crimson-300">{hint}</p>}
    </div>
  );
}
