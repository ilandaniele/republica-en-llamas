import { queryOptions } from '@tanstack/react-query';
import { apiGet, apiSend, isOfflineMode } from '../../lib/api.js';
import { i18n } from '../../lib/i18n.js';

export const MIN_PASSWORD = 12;
export const MAX_PASSWORD = 128;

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
  if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD)
    return i18n.t('reset.error.length', { min: MIN_PASSWORD, max: MAX_PASSWORD });
  if (password !== confirmation) return i18n.t('reset.error.mismatch');
  return null;
}
