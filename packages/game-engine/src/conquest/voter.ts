import { clamp } from '../utils.js';
import { unrestLevel } from './crisis.js';
import { nationalEconomy, purchasingPower } from './economy.js';
import { currentGovernment } from './politics/government.js';
import { shiftSupport, withProvince } from './support.js';
import type { ConquestAction, ConquestState } from './types.js';

/** What a household pays every turn while money keeps its value. */
export const LIVING_COST = 8;
/** How much of what wages lose ends up in the bills too. */
const PRICE_PRESSURE = 0.5;
/** What an odd job pays a voter; politicians raise funds at the usual rate instead. */
export const ODD_JOB_PAY = 4;
/** The family grows: every so many turns the month costs a bit more. */
export const FAMILY_GROWS_EVERY = 8;
/** The children leave home sooner or later: the month stops getting dearer. */
const MAX_FAMILY = 6;
/** Months of bills put aside that count as savings. */
export const SAVED_MONTHS = 4;
/** Turns in a row without covering the month before the player leaves the country. */
export const MAX_UNPAID_TURNS = 4;
/** Lowest worth of wages, and highest unemployment, that still count as living well. */
export const FAIR_WAGES = 0.85;
export const FAIR_UNEMPLOYMENT = 12;

export const MARCH_EFFECT = { renown: 2, unrest: 5, governmentSupport: -3 } as const;
export const VOLUNTEER_EFFECT = { funds: -6, renown: 3, unrest: -6 } as const;

/** A voter never holds office, so nothing that starts a political career is open to them. */
const CAREER_ACTIONS: ReadonlySet<ConquestAction['type']> = new Set([
  'join_party',
  'found_party',
  'organize_cell',
]);

export type LivingCondition = 'bills' | 'savings' | 'wages' | 'jobs' | 'calm' | 'heard';

export type VoterActionError = 'voter_life' | 'voters_only';

export function livingCost(state: ConquestState): number {
  const base = LIVING_COST + Math.min(MAX_FAMILY, Math.floor(state.turn / FAMILY_GROWS_EVERY));
  return Math.round(base * (1 + (1 - purchasingPower(state)) * PRICE_PRESSURE));
}

/** What makes this a good turn for a household; each one met is worth a point. */
export function livingConditions(state: ConquestState): Record<LivingCondition, boolean> {
  const { funds, home } = state.player;
  const cost = livingCost(state);
  const voted = state.household?.voted;
  return {
    bills: funds >= cost,
    savings: funds >= cost * SAVED_MONTHS,
    wages: purchasingPower(state) >= FAIR_WAGES,
    jobs: (nationalEconomy(state)?.unemployment ?? 0) <= FAIR_UNEMPLOYMENT,
    calm: unrestLevel(state.provinces[home]!) === 'calm',
    heard: !!voted && voted === currentGovernment(state)?.party,
  };
}

export const livingPoints = (state: ConquestState): number =>
  Object.values(livingConditions(state)).filter(Boolean).length;

/** Closes a voter's month: scores how they live, pays the bills and counts the ones they could not. */
export function settleHousehold(state: ConquestState): ConquestState {
  const { household, player } = state;
  if (!household || player.status !== 'active' || state.world?.jail) return state;
  const cost = livingCost(state);
  const unpaidTurns = player.funds >= cost ? 0 : household.unpaidTurns + 1;
  const settled: ConquestState = {
    ...state,
    score: state.score + livingPoints(state),
    household: { unpaidTurns, voted: state.politics?.vote ?? household.voted },
    player: { ...player, funds: Math.max(0, player.funds - cost) },
  };
  if (unpaidTurns < MAX_UNPAID_TURNS) return settled;
  return {
    ...settled,
    isOver: true,
    player: { ...settled.player, status: 'emigrated' },
    log: [...state.log, { turn: state.turn, kind: 'emigrated' }],
  };
}

export function voterError(
  state: ConquestState,
  action: ConquestAction,
): VoterActionError | 'needs_funds' | null {
  const isCivic = action.type === 'march' || action.type === 'volunteer';
  if (!state.household) return isCivic ? 'voters_only' : null;
  if (CAREER_ACTIONS.has(action.type)) return 'voter_life';
  return action.type === 'volunteer' && state.player.funds < -VOLUNTEER_EFFECT.funds ? 'needs_funds' : null;
}

/** Marches against whoever governs: the street heats up and the ruling party loses votes at home. */
export function marchInProtest(state: ConquestState): ConquestState {
  const { player } = state;
  const ruling = currentGovernment(state)?.party;
  const marched = withProvince(state, player.home, ({ unrest, support }) => ({
    unrest: clamp(unrest + MARCH_EFFECT.unrest, 0, 100),
    support: ruling ? shiftSupport(support, ruling, MARCH_EFFECT.governmentSupport) : support,
  }));
  return {
    ...marched,
    player: { ...player, renown: clamp(player.renown + MARCH_EFFECT.renown, 0, 100) },
    log: [...state.log, { turn: state.turn, kind: 'marched' }],
  };
}

/** Lends a hand at the neighbourhood kitchen: it costs money and calms the province. */
export function volunteerAtKitchen(state: ConquestState): ConquestState {
  const { player } = state;
  const helped = withProvince(state, player.home, ({ unrest }) => ({
    unrest: clamp(unrest + VOLUNTEER_EFFECT.unrest, 0, 100),
  }));
  return {
    ...helped,
    player: {
      ...player,
      funds: player.funds + VOLUNTEER_EFFECT.funds,
      renown: clamp(player.renown + VOLUNTEER_EFFECT.renown, 0, 100),
    },
  };
}
