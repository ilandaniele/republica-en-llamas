import { clamp, createRng } from '../../utils.js';
import { AI_PARTIES } from '../constants.js';
import type { AiPartyId } from '../constants.js';
import { countryStress } from '../economy.js';
import { holdsPresidency } from '../presidency.js';
import { CONQUEST_SCENARIOS } from '../scenarios.js';
import { nationalShare } from '../support.js';
import type { ConquestState } from '../types.js';
import { partyFigure } from './figures.js';
import type { AiGovernment, ConquestPolitics, PoliticsLogEntry } from './types.js';

/** Turns between internal elections of the player's own party. */
export const INTERNAL_EVERY = 8;
export const MAX_MOMENTUM = 6;

/** Keeps the opening names on their own dice, so the rest of the game rolls the same. */
const POLITICS_SALT = 0x5f3759df;

/** The established party with the most votes nationwide, leaving some out. */
export function leadingAiParty(
  state: Pick<ConquestState, 'provinces'>,
  exclude: readonly (string | null)[] = [],
): AiPartyId {
  const share = (party: AiPartyId) => nationalShare(state, (p) => p.support[party]);
  return AI_PARTIES.filter((party) => !exclude.includes(party)).reduce((best, party) =>
    share(party) > share(best) ? party : best,
  );
}

function openingGovernment(
  state: ConquestState,
  candidates: ConquestPolitics['candidates'],
): AiGovernment | null {
  if (holdsPresidency(state)) return null;
  if (state.scenarioId && state.turn < state.electionEvery) {
    const { party, name } = CONQUEST_SCENARIOS[state.scenarioId].president;
    return { party, name };
  }
  const party = leadingAiParty(state);
  return { party, name: candidates[party] };
}

/** The part of national politics that belongs to one player, as it opens. */
export function openingCampaign(turn: number) {
  return {
    vote: null,
    momentum: 0,
    followUp: null,
    line: 'moderate',
    lineReadyAt: 0,
    leads: true,
    internalDue: turn + INTERNAL_EVERY,
    pacts: {},
    nominees: {},
  } satisfies Partial<ConquestPolitics>;
}

function startingPolitics(state: ConquestState): ConquestPolitics {
  const rng = createRng(state.seed ^ POLITICS_SALT);
  const candidates = Object.fromEntries(
    AI_PARTIES.map((party) => [party, partyFigure(party, rng())]),
  ) as ConquestPolitics['candidates'];
  return {
    government: openingGovernment(state, candidates),
    candidates,
    wear: {},
    inherited: countryStress(state),
    ...openingCampaign(state.turn),
  };
}

/** Opens national politics in a new game, and fills it in saves from before it existed. */
export function withPoliticsDefaults(state: ConquestState): ConquestState {
  return { ...state, politics: { ...startingPolitics(state), ...state.politics } };
}

export function updatePolitics(state: ConquestState, update: Partial<ConquestPolitics>): ConquestState {
  return state.politics ? { ...state, politics: { ...state.politics, ...update } } : state;
}

export function gainMomentum(state: ConquestState, amount: number): ConquestState {
  if (!state.politics) return state;
  return updatePolitics(state, {
    momentum: clamp(state.politics.momentum + amount, -MAX_MOMENTUM, MAX_MOMENTUM),
  });
}

/** A log line as each caller writes it: the turn is filled in here. */
export type Untimed<E> = E extends { turn: number } ? Omit<E, 'turn'> : never;

export function logPolitics(state: ConquestState, entry: Untimed<PoliticsLogEntry>): ConquestState {
  return { ...state, log: [...state.log, { turn: state.turn, ...entry } as PoliticsLogEntry] };
}
