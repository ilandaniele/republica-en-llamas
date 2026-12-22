import { i18n } from '../../../lib/i18n.js';
import { MIN_PASSWORD_LENGTH } from '../../../lib/passwordRules.js';
import { MIN_USERNAME_LENGTH } from '../useUsernameAvailability.js';

const USERNAME_PATTERN = /^[\p{L}\p{N}_.-]{3,24}$/u;

interface RegistrationInput {
  username: string;
  password: string;
  usernameAvailable: boolean | null;
}

export function usernameFormatError(username: string): string | null {
  const name = username.trim().normalize('NFC');
  if (!name) return i18n.t('auth.error.usernameRequired');
  if (name.length < MIN_USERNAME_LENGTH) return i18n.t('auth.error.usernameTooShort');
  if (!USERNAME_PATTERN.test(name)) return i18n.t('auth.error.usernameFormat');
  return null;
}

/** Returns the first validation error message, or null when the form is valid. */
export function validateRegistration({
  username,
  password,
  usernameAvailable,
}: RegistrationInput): string | null {
  const formatError = usernameFormatError(username);
  if (formatError) return formatError;
  if (usernameAvailable === false) return i18n.t('auth.error.usernameTaken');
  if (password.length < MIN_PASSWORD_LENGTH)
    return i18n.t('auth.error.passwordTooShort', { min: MIN_PASSWORD_LENGTH });
  return null;
}
