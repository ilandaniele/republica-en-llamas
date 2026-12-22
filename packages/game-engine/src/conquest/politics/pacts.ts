import { clamp } from '../../utils.js';
import { AI_PARTIES, COSTS } from '../constants.js';
import type { AiPartyId } from '../constants.js';
import { stepRng } from '../support.js';
import type { ConquestPartyId, ConquestState } from '../types.js';
import { logPolitics, updatePolitics } from './state.js';
import type { AllianceTerms, PactBreakReason, PoliticsActionError } from './types.js';

export const ALLIANCE_TERMS: Record<AllianceTerms, { cost: number; upkeep: number }> = {
  program: { cost: COSTS.alliance, upkeep: 0 },
  treasury: { cost: 10, upkeep: 3 },
};
export const DEFAULT_TERMS: AllianceTerms = 'program';

/** Chance that each ally walks out after the player loses an election. */
const DEFEAT_BREAK_CHANCE = 0.35;
/** Renown lost for breaking your word, rather than running out of money or votes. */
export const BROKEN_WORD = 3;

export function allianceCost(state: ConquestState, terms: AllianceTerms = DEFAULT_TERMS): number {
  return state.politics ? ALLIANCE_TERMS[terms].cost : COSTS.alliance;
}

export function signPact(
  state: ConquestState,
  party: AiPartyId,
  terms: AllianceTerms = DEFAULT_TERMS,
): ConquestState {
  if (!state.politics) return state;
  return updatePolitics(state, { pacts: { ...state.politics.pacts, [party]: terms } });
}

export function breakPact(
  state: ConquestState,
  party: ConquestPartyId,
  reason: PactBreakReason,
): ConquestState {
  const { [party]: _ended, ...pacts } = state.politics!.pacts;
  const allies = state.player.allies.filter((ally) => ally !== party);
  const cost = reason === 'funds' || reason === 'defeat' ? 0 : BROKEN_WORD;
  const renown = clamp(state.player.renown - cost, 0, 100);
  const alone = updatePolitics({ ...state, player: { ...state.player, allies, renown } }, { pacts });
  return logPolitics(alone, { kind: 'pact_broken', party, reason });
}

const alliesOn = (state: ConquestState, terms: AllianceTerms) =>
  state.player.allies.filter((ally) => state.politics?.pacts[ally] === terms);

/** Every ally on these terms walks out. */
export function breakPacts(
  state: ConquestState,
  terms: AllianceTerms,
  reason: PactBreakReason,
): ConquestState {
  return alliesOn(state, terms).reduce((next, ally) => breakPact(next, ally, reason), state);
}

/** Pays the allies who joined for money; those who are not paid leave. */
export function payPacts(state: ConquestState): ConquestState {
  const { upkeep } = ALLIANCE_TERMS.treasury;
  return alliesOn(state, 'treasury').reduce(
    (next, ally) =>
      next.player.funds >= upkeep
        ? { ...next, player: { ...next.player, funds: next.player.funds - upkeep } }
        : breakPact(next, ally, 'funds'),
    state,
  );
}

/** After a lost election each signed ally may look for a better partner. */
export function shakePacts(state: ConquestState): ConquestState {
  const signed = AI_PARTIES.filter(
    (party) => state.player.allies.includes(party) && state.politics?.pacts[party],
  );
  if (!signed.length) return state;
  const [rng, next] = stepRng(state);
  return signed.reduce(
    (current, ally) => (rng() < DEFEAT_BREAK_CHANCE ? breakPact(current, ally, 'defeat') : current),
    next,
  );
}

export function breakAllianceError(state: ConquestState, party: AiPartyId): PoliticsActionError | null {
  return state.player.allies.includes(party) ? null : 'no_pact';
}
