import { AI_PARTIES, CONQUEST_PROVINCE_IDS, OFFICE_LADDER, PLAYER_PARTY_COLORS } from '../constants.js';
import type { AiPartyId } from '../constants.js';
import { MAX_PARTY_NAME } from '../rules.js';
import type { ConquestOffice, PlayerParty, PresidentialDecision } from '../types.js';
import type { ConquestMatchAction, EventChoice } from './types.js';

export const MIN_PARTY_NAME = 2;
/** No province holds more than a few dozen troops; anything larger is not a real order. */
const MAX_TROOP_ORDER = 200;
const PARTY_NAME_CHARS = /^[\p{L}\p{M}\p{N} .,'&-]+$/u;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isAiParty(value: unknown): value is AiPartyId {
  return AI_PARTIES.includes(value as AiPartyId);
}

export function isProvinceId(value: unknown): value is string {
  return typeof value === 'string' && CONQUEST_PROVINCE_IDS.includes(value);
}

function isTroopAmount(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= MAX_TROOP_ORDER;
}

function parseMove({ from, to, amount }: Record<string, unknown>): ConquestMatchAction | null {
  return isProvinceId(from) && isProvinceId(to) && isTroopAmount(amount)
    ? { type: 'move_troops', from, to, amount }
    : null;
}

function parseCandidacy(office: unknown): ConquestMatchAction | null {
  if (office === undefined) return { type: 'run_for_office' };
  return OFFICE_LADDER.includes(office as ConquestOffice)
    ? { type: 'run_for_office', office: office as ConquestOffice }
    : null;
}

/** Rebuilds one of the plainest orders from known fields only; the rest are read with the solo moves. */
export function parseBasicAction(value: unknown): ConquestMatchAction | null {
  if (!isRecord(value)) return null;
  const { type, province } = value;
  switch (type) {
    case 'fundraise':
    case 'hire_security':
    case 'develop_supplies':
    case 'civil_war':
      return { type };
    case 'militate':
    case 'campaign':
    case 'train_troops':
      return isProvinceId(province) ? { type, province } : null;
    case 'run_for_office':
      return parseCandidacy(value.office);
    case 'move_troops':
      return parseMove(value);
    default:
      return null;
  }
}

export function parseEventChoice(value: unknown): EventChoice | null {
  return value === 0 || value === 1 ? value : null;
}

/** Classic cards have a handful of options; anything larger is not a real answer. */
const MAX_PRESIDENTIAL_CHOICE = 9;

/** Law tools whose odds hang on the government's seed, which online players never see. */
const SOLO_LAW_TOOLS = ['bought', 'consulta'];

/** Rebuilds an untrusted answer to a classic card: `{ choice }` or `{ congress }`, never both. */
export function parsePresidentialDecision(value: unknown): PresidentialDecision | null {
  if (!isRecord(value) || ('choice' in value && 'congress' in value)) return null;
  if (SOLO_LAW_TOOLS.some((tool) => tool in value)) return null;
  const { choice, congress } = value;
  if (Number.isInteger(choice) && (choice as number) >= 0 && (choice as number) <= MAX_PRESIDENTIAL_CHOICE)
    return { choice: choice as number };
  return congress === 'vote' || congress === 'withdraw' ? { congress } : null;
}

/** Collapses spacing and drops control or invisible characters; React escapes the rest on render. */
export function cleanPartyName(value: string): string {
  return value
    .normalize('NFC')
    .replace(/[\p{C}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Comparison key so "Frente  Sur" and "frente sur" count as the same party. */
export function foundedPartyKey(party: PlayerParty): string {
  return cleanPartyName(party.name).normalize('NFKC').toLocaleLowerCase('es');
}

/**
 * A party founded in the lobby: 2-24 letters, digits, spaces and . , ' & - (at least one letter),
 * in one of the founding colours. Returns the cleaned party or null.
 */
export function parseFoundedParty(value: unknown): PlayerParty | null {
  if (!isRecord(value) || typeof value.name !== 'string' || typeof value.color !== 'string') return null;
  const name = cleanPartyName(value.name);
  const validName =
    name.length >= MIN_PARTY_NAME &&
    name.length <= MAX_PARTY_NAME &&
    PARTY_NAME_CHARS.test(name) &&
    /\p{L}/u.test(name);
  const validColor = (PLAYER_PARTY_COLORS as readonly string[]).includes(value.color);
  return validName && validColor ? { name, color: value.color } : null;
}
