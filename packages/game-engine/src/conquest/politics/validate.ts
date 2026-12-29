import { isRecord } from '../../runValidation.js';
import { AI_PARTIES } from '../constants.js';
import { isAiParty, isProvinceId } from '../multiplayer/schema.js';
import { isCount, isName, isOneOf, isParty } from '../saveChecks.js';
import { VOTE_CARD_IDS } from './cards.js';
import { MAX_NOMINEES } from './nominees.js';
import { ALLIANCE_TERMS } from './pacts.js';
import { PARTY_LINES } from './party.js';
import { MAX_MOMENTUM } from './state.js';

type Json = Record<string, unknown>;

/** More than any party could wear out by governing, in the endless games saved before there was a limit. */
const MAX_WEAR = 400;

const isTerms = (value: unknown) => isOneOf(Object.keys(ALLIANCE_TERMS), value);

function isGovernment(value: unknown): boolean {
  if (value === null) return true;
  return isRecord(value) && isAiParty(value.party) && isName(value.name);
}

function isFollowUp(value: unknown): boolean {
  if (value === null) return true;
  return isRecord(value) && isOneOf(VOTE_CARD_IDS, value.cardId) && isCount(value.due);
}

function isWear(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return Object.entries(value).every(
    ([party, points]) => isParty(party) && Number.isFinite(points) && Math.abs(points as number) <= MAX_WEAR,
  );
}

const isInherited = (value: unknown) =>
  Number.isFinite(value) && (value as number) >= 0 && (value as number) <= 100;

function hasValidRace({ government, candidates, vote, wear, inherited, momentum, followUp }: Json): boolean {
  return (
    isGovernment(government) &&
    isRecord(candidates) &&
    AI_PARTIES.every((party) => isName(candidates[party])) &&
    (vote === null || vote === 'blank' || isParty(vote)) &&
    isWear(wear) &&
    isInherited(inherited) &&
    Number.isFinite(momentum) &&
    Math.abs(momentum as number) <= MAX_MOMENTUM &&
    isFollowUp(followUp)
  );
}

function isNominees(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const entries = Object.entries(value);
  return entries.length <= MAX_NOMINEES && entries.every(([id, name]) => isProvinceId(id) && isName(name));
}

function isSection(value: unknown): boolean {
  if (value === undefined) return true;
  return (
    isRecord(value) && isParty(value.party) && typeof value.chairs === 'boolean' && isCount(value.readyAt)
  );
}

function hasValidParty({ line, lineReadyAt, leads, internalDue, pacts, nominees, section }: Json): boolean {
  return (
    isOneOf(PARTY_LINES, line) &&
    isCount(lineReadyAt) &&
    typeof leads === 'boolean' &&
    isCount(internalDue) &&
    isRecord(pacts) &&
    Object.entries(pacts).every(([party, terms]) => isParty(party) && isTerms(terms)) &&
    isNominees(nominees) &&
    isSection(section)
  );
}

/** Whether the politics of an untrusted save, defaults already filled in, are ones the game can hold. */
export function isPolitics(value: unknown): boolean {
  return isRecord(value) && hasValidRace(value) && hasValidParty(value);
}
