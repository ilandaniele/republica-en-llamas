import { isAiParty, isProvinceId } from '../multiplayer/schema.js';
import type { ConquestAction } from '../types.js';
import { CONQUEST_PARTIES } from '../constants.js';
import { ALLIANCE_TERMS } from './pacts.js';
import { PARTY_LINES } from './party.js';
import type { AllianceTerms, ConquestBallot, PoliticsAction } from './types.js';

type SoloAlliance = Extract<ConquestAction, { type: 'alliance' }>;

const BALLOTS: readonly ConquestBallot[] = [...CONQUEST_PARTIES, 'blank'];
const TERMS = Object.keys(ALLIANCE_TERMS) as AllianceTerms[];

function parseAlliance({ party, terms }: Record<string, unknown>): SoloAlliance | null {
  if (!isAiParty(party)) return null;
  if (terms === undefined) return { type: 'alliance', party };
  const agreed = TERMS.find((option) => option === terms);
  return agreed ? { type: 'alliance', party, terms: agreed } : null;
}

/** Rebuilds an untrusted vote, campaign or party move from known fields only. */
export function parsePoliticsMove(value: Record<string, unknown>): PoliticsAction | SoloAlliance | null {
  const { type, province } = value;
  switch (type) {
    case 'buy_ads':
    case 'call_internal':
    case 'leave_party':
      return { type };
    case 'cast_vote': {
      const ballot = BALLOTS.find((option) => option === value.ballot);
      return ballot ? { type, ballot } : null;
    }
    case 'set_line': {
      const line = PARTY_LINES.find((option) => option === value.line);
      return line ? { type, line } : null;
    }
    case 'break_alliance':
      return isAiParty(value.party) ? { type, party: value.party } : null;
    case 'rally':
    case 'nominate_governor':
      return isProvinceId(province) ? { type, province } : null;
    case 'alliance':
      return parseAlliance(value);
    default:
      return null;
  }
}
