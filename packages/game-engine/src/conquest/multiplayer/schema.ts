import { AI_PARTIES, CONQUEST_PROVINCE_IDS } from '../constants.js';
import type { AiPartyId } from '../constants.js';
import { MATCH_ACTIONS_PER_ROUND } from './constants.js';
import type { ConquestMatchAction } from './types.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isAiParty(value: unknown): value is AiPartyId {
  return AI_PARTIES.includes(value as AiPartyId);
}

export function isProvinceId(value: unknown): value is string {
  return typeof value === 'string' && CONQUEST_PROVINCE_IDS.includes(value);
}

/** Rebuilds an untrusted action from known fields only, or null when it is not a match action. */
export function parseConquestMatchAction(value: unknown): ConquestMatchAction | null {
  if (!isRecord(value)) return null;
  const { type, province, party } = value;
  switch (type) {
    case 'fundraise':
    case 'run_for_office':
    case 'hire_security':
      return { type };
    case 'militate':
    case 'campaign':
      return isProvinceId(province) ? { type, province } : null;
    case 'alliance':
      return isAiParty(party) ? { type, party } : null;
    default:
      return null;
  }
}

export function parseConquestPlan(value: unknown): ConquestMatchAction[] | null {
  if (!Array.isArray(value) || value.length > MATCH_ACTIONS_PER_ROUND) return null;
  const plan = value.map(parseConquestMatchAction);
  return plan.every((action) => action !== null) ? (plan as ConquestMatchAction[]) : null;
}
