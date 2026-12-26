import { createAuthClient } from 'better-auth/react';
import { anonymousClient } from 'better-auth/client/plugins';
import { ApiError, apiGet, apiSend, isOfflineMode } from './api.js';
import { loadAccountSaves } from './cloudSave/accountSaves.js';
import { i18n } from './i18n.js';
import { MIN_PASSWORD_LENGTH } from './passwordRules.js';

export const authClient = createAuthClient({ plugins: [anonymousClient()] });

const USERNAME_NOT_SAVED = 'Username not saved';
const USERNAME_TAKEN_AFTER_SIGN_UP = 'Username not saved: name taken';

const AUTH_ERRORS: [message: string, key: string][] = [
  [USERNAME_TAKEN_AFTER_SIGN_UP, 'usernameTakenAfterSignUp'],
  [USERNAME_NOT_SAVED, 'usernameNotSaved'],
  ['Invalid email or password', 'credentials'],
  ['User already exists', 'signUp'],
  ['Invalid email', 'email'],
  ['Password too short', 'passwordTooShort'],
  ['Email not verified', 'emailNotVerified'],
  ['Username taken', 'usernameTaken'],
  ['Failed to fetch', 'connection'],
  ['Too many requests', 'tooManyRequests'],
];

export function translateAuthError(message: string): string {
  const key = AUTH_ERRORS.find(([match]) => message.includes(match))?.[1] ?? 'generic';
  return i18n.t(`auth.error.${key}`, { min: MIN_PASSWORD_LENGTH });
}

export function signIn(email: string, password: string, rememberMe = true) {
  return authClient.signIn.email({ email, password, rememberMe });
}

export function saveUsername(username: string) {
  return apiSend<{ username: string }>('profile', { username: username.trim() }, 'PATCH');
}

function isClientError(error: unknown) {
  return error instanceof ApiError && error.status >= 400 && error.status < 500;
}

async function saveUsernameAfterSignUp(username: string): Promise<string | null> {
  try {
    await saveUsername(username).catch((error: unknown) => {
      if (isClientError(error)) throw error;
      return saveUsername(username);
    });
    return null;
  } catch (error) {
    return error instanceof ApiError && error.status === 409
      ? USERNAME_TAKEN_AFTER_SIGN_UP
      : USERNAME_NOT_SAVED;
  }
}

export async function signUp(email: string, password: string, username: string) {
  const result = await authClient.signUp.email({ email, password, name: username.trim() });
  if (result.error) return result;
  return { ...result, usernameError: await saveUsernameAfterSignUp(username) };
}

/** Saves what is left, signs out and clears the account's games from this browser. */
export async function signOut() {
  const { flushClassicCloud, leaveClassicCloud } = await import('../stores/classicCloud.js');
  const saves = await loadAccountSaves();
  await Promise.all([flushClassicCloud(), ...saves.map(({ flush }) => flush())]);
  const result = await authClient.signOut();
  if (!result.error) {
    leaveClassicCloud();
    for (const { leave } of saves) leave();
  }
  return result;
}

export const isGoogleSignInEnabled = import.meta.env['VITE_GOOGLE_SIGN_IN'] === 'true';

export function signInWithGoogle() {
  return authClient.signIn.social({ provider: 'google', callbackURL: '/' });
}

export function requestPasswordReset(email: string) {
  return authClient.requestPasswordReset({ email, redirectTo: '/reset-password' });
}

export async function checkUsernameAvailable(username: string): Promise<boolean> {
  if (isOfflineMode) return true;
  const params = new URLSearchParams({ name: username });
  const result = await apiGet<{ available: boolean }>(`username-available?${params.toString()}`);
  return result.available;
}
