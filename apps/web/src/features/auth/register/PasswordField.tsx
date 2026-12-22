import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { MIN_PASSWORD_LENGTH } from '../../../lib/passwordRules.js';

export function PasswordField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useTranslation();
  const inputId = useId();
  const hintId = useId();
  const isTooShort = value.length > 0 && value.length < MIN_PASSWORD_LENGTH;
  return (
    <div className="field">
      <label htmlFor={inputId}>{t('auth.password')}</label>
      <input
        id={inputId}
        type="password"
        autoComplete="new-password"
        placeholder={t('auth.passwordHint', { min: MIN_PASSWORD_LENGTH })}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        aria-invalid={isTooShort}
        aria-describedby={isTooShort ? hintId : undefined}
        className="field-input"
      />
      {isTooShort && (
        <p id={hintId} className="text-base text-crimson-300">
          <span aria-hidden="true">
            {'▓'.repeat(value.length)}
            {'░'.repeat(MIN_PASSWORD_LENGTH - value.length)}{' '}
          </span>
          {value.length}/{MIN_PASSWORD_LENGTH}
          <span className="sr-only"> {t('auth.characters')}</span>
        </p>
      )}
    </div>
  );
}
