import type { AiPartyId } from '../constants.js';
import { countryStress, shiftNation } from '../economy.js';
import { holdsPresidency } from '../presidency.js';
import type { ConquestPartyId, ConquestState, NationalEffect } from '../types.js';
import { leadingAiParty, logPolitics, updatePolitics } from './state.js';
import type { AiGovernment } from './types.js';

/** What each party's government does to the country every turn it is in office. */
export const GOVERNMENT_PROGRAMS: Record<AiPartyId, NationalEffect> = {
  libertarios: { inflation: -1.2, unemployment: 0.4, unrest: 0.2 },
  pj: { inflation: 1.2, unemployment: -0.3, unrest: -0.2 },
  ucr: { dollar: -0.6, unemployment: 0.1, unrest: -0.1 },
  pro: { inflation: -0.4, dollar: -0.8, unrest: 0.2 },
  izquierda: { unemployment: -0.4, dollar: 1.2, unrest: -0.2 },
  provinciales: { inflation: 0.6, unrest: -0.3 },
};

export interface CurrentGovernment {
  party: ConquestPartyId | null;
  name: string;
  isPlayer: boolean;
}

function interimGovernment(state: ConquestState): AiGovernment {
  const party = leadingAiParty(state, [state.player.party]);
  return { party, name: state.politics!.candidates[party] };
}

/** Who governs the country right now, or null online. */
export function currentGovernment(state: ConquestState): CurrentGovernment | null {
  if (!state.politics) return null;
  if (holdsPresidency(state)) return { party: state.player.party, name: state.player.name, isPlayer: true };
  const { party, name } = state.politics.government ?? interimGovernment(state);
  return { party, name, isPlayer: false };
}

/** One turn of an AI president: their programme moves the country. */
export function runGovernment(state: ConquestState): ConquestState {
  const government = state.politics?.government;
  if (!government || holdsPresidency(state)) return state;
  return shiftNation(state, GOVERNMENT_PROGRAMS[government.party]);
}

/** Clears the AI president when the player takes over, or seats an interim one when they fall. */
export function settleGovernment(state: ConquestState): ConquestState {
  if (!state.politics) return state;
  const { government } = state.politics;
  if (holdsPresidency(state)) return government ? updatePolitics(state, { government: null }) : state;
  if (government) return state;
  const interim = interimGovernment(state);
  return logPolitics(updatePolitics(state, { government: interim, inherited: countryStress(state) }), {
    kind: 'interim',
    party: interim.party,
    name: interim.name,
  });
}
