import { ApiError, apiSend } from '../../lib/api.js';

/** Null when the account is gone; otherwise the i18n key of what went wrong. */
export async function deleteAccount(proof: string, hasPassword: boolean): Promise<string | null> {
  try {
    await apiSend('account', { proof }, 'DELETE');
    return null;
  } catch (failure) {
    const status = failure instanceof ApiError ? failure.status : 0;
    if (status === 403)
      return hasPassword ? 'deleteAccount.error.wrongPassword' : 'deleteAccount.error.wrongEmail';
    return status === 429 ? 'auth.error.tooManyRequests' : 'deleteAccount.error.failed';
  }
}
