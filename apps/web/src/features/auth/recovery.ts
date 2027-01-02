import { queryOptions } from '@tanstack/react-query';
import { apiGet, apiSend, isOfflineMode } from '../../lib/api.js';
import { i18n } from '../../lib/i18n.js';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../../lib/passwordRules.js';

export interface RecoveryStatus {
  createdAt: string | null;
  hasPassword: boolean;
}

export function recoveryStatusQuery(userId: string | undefined) {
  return queryOptions({
    queryKey: ['recovery-code', userId],
    queryFn: () => apiGet<RecoveryStatus>('recovery-code'),
    enabled: !!userId && !isOfflineMode,
  });
}

export async function createRecoveryCode(proof: string): Promise<string> {
  return (await apiSend<{ code: string }>('recovery-code', { proof })).code;
}

export function recoverPassword(email: string, code: string, password: string): Promise<{ ok: true }> {
  return apiSend('recover-password', { email, code, password });
}

/** Same rules as the server, worded for the player; null when the pair is fine. */
export function passwordProblem(password: string, confirmation: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH)
    return i18n.t('reset.error.length', { min: MIN_PASSWORD_LENGTH, max: MAX_PASSWORD_LENGTH });
  if (password !== confirmation) return i18n.t('reset.error.mismatch');
  return null;
}
