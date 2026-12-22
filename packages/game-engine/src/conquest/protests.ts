import { clamp } from '../utils.js';
import { unrestLevel } from './crisis.js';
import { shiftNation } from './economy.js';
import { pathCommandedProvinces, shiftCareer } from './paths.js';
import type { ConquestActionError } from './rules.js';
import { shiftSupport, stepRng, withProvince } from './support.js';
import type { ConquestEventChoice, ConquestPlayer, ConquestState, ProtestMethod } from './types.js';

export const NEGOTIATION: ConquestEventChoice = { funds: -12, renown: 1, support: 1, unrest: -10 };
export const REPRESSION: ConquestEventChoice = { renown: -3, support: -3, unrest: -20 };
/** Repression gone wrong: a victim, a video and a bigger crowd the next day. */
const BACKFIRE: ConquestEventChoice = { renown: -6, support: -6, unrest: 12 };
/** Approval a president loses for repressing, whatever comes of it. */
export const REPRESSION_APPROVAL = -2;
const BACKFIRE_CHANCE = 0.35;
/** Military and police ranks know how to hold a line. */
const BACKFIRE_RANK_RELIEF = 0.05;

/** Chance that repressing a protest makes it worse. */
export function backfireChance({ path, rank }: ConquestPlayer): number {
  const trained = path === 'military' || path === 'police' ? rank : 0;
  return BACKFIRE_CHANCE - trained * BACKFIRE_RANK_RELIEF;
}

function officePolice(state: ConquestState): string[] {
  const { status, office, home } = state.player;
  if (status !== 'active') return [];
  if (office === 'presidente') return Object.keys(state.provinces);
  return office === 'gobernador' ? [home] : [];
}

/** True when the player's office, or military or police rank, answers for the streets of a province. */
export function policesProvince(state: ConquestState, province: string): boolean {
  return (
    !!state.economy &&
    state.provinces[province]?.force === 'state' &&
    (officePolice(state).includes(province) || pathCommandedProvinces(state).includes(province))
  );
}

export function protestError(
  state: ConquestState,
  province: string,
  method: ProtestMethod,
): ConquestActionError | null {
  if (!policesProvince(state, province)) return 'not_commanded';
  if (unrestLevel(state.provinces[province]!) === 'calm') return 'no_protest';
  return method === 'negotiate' && state.player.funds < -NEGOTIATION.funds! ? 'needs_funds' : null;
}

/** Talks a protest down for funds, or clears the street by force and risks setting it on fire. */
export function applyProtest(state: ConquestState, province: string, method: ProtestMethod): ConquestState {
  const [rng, next] = stepRng(state);
  const backfired = method === 'repress' && rng() < backfireChance(state.player);
  const effect = method === 'negotiate' ? NEGOTIATION : backfired ? BACKFIRE : REPRESSION;
  const { party } = state.player;
  const handled = withProvince(next, province, (p) => ({
    unrest: clamp(p.unrest + effect.unrest!, 0, 100),
    ...(party && { support: shiftSupport(p.support, party, effect.support!) }),
  }));
  const answered: ConquestState = {
    ...handled,
    player: shiftCareer(handled.player, effect),
    log: [...handled.log, { turn: state.turn, kind: 'protest', province, method, backfired }],
  };
  return method === 'repress' ? shiftNation(answered, { approval: REPRESSION_APPROVAL }) : answered;
}
