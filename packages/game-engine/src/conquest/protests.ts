import { clamp } from '../utils.js';
import { commandLimit } from './command.js';
import { unrestLevel } from './crisis.js';
import { shiftNation } from './economy.js';
import { pathCommandedProvinces, shiftCareer } from './paths.js';
import type { ConquestActionError } from './rules.js';
import { shiftSupport, stepRng, withProvince } from './support.js';
import type { ConquestEventChoice, ConquestPlayer, ConquestState, ProtestMethod, UnitType } from './types.js';

export const NEGOTIATION: ConquestEventChoice = { funds: -12, renown: 1, support: 1, unrest: -10 };

export type CrowdUnit = Exclude<UnitType, 'rebels'>;

interface CrowdControl {
  effect: ConquestEventChoice;
  /** Approval a president loses for sending them, whatever comes of it. */
  approval: number;
  /** Chance that it goes wrong, before training and numbers. */
  risk: number;
}

/** What each force does to a protest, the best trained for it first: soldiers clear a street and outrage the country. */
export const REPRESSION: Record<CrowdUnit, CrowdControl> = {
  police: { effect: { renown: -3, support: -3, unrest: -20 }, approval: -2, risk: 0.35 },
  gendarmerie: { effect: { renown: -4, support: -4, unrest: -22 }, approval: -3, risk: 0.4 },
  army: { effect: { renown: -7, support: -7, unrest: -28 }, approval: -7, risk: 0.5 },
};
const CROWD_UNITS = Object.keys(REPRESSION) as CrowdUnit[];
/** Repression gone wrong: a victim, a video and a bigger crowd the next day. */
const BACKFIRE: ConquestEventChoice = { renown: -6, support: -6, unrest: 12 };
/** Military and police ranks know how to hold a line. */
const BACKFIRE_RANK_RELIEF = 0.05;
/** A police line holds better with more officers behind the first. */
const BACKFIRE_LINE_RELIEF = 0.03;
const FULL_POLICE_LINE = 5;

/** Chance that repressing a protest with a force makes it worse. */
export function backfireChance(
  { path, rank }: Pick<ConquestPlayer, 'path' | 'rank'>,
  unit: CrowdUnit = 'police',
  amount = 1,
): number {
  const trained = path === 'military' || path === 'police' ? rank : 0;
  const line = unit === 'police' ? Math.min(amount, FULL_POLICE_LINE) - 1 : 0;
  return Math.max(0, REPRESSION[unit].risk - trained * BACKFIRE_RANK_RELIEF - line * BACKFIRE_LINE_RELIEF);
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

/** Forces the player can send against a protest in a province, the best trained for it first. */
export function crowdUnits(state: ConquestState, province: string): CrowdUnit[] {
  if (!policesProvince(state, province)) return [];
  const { units } = state.provinces[province]!;
  return CROWD_UNITS.filter((unit) => units?.[unit] && commandLimit(state, province, unit) > 0);
}

export function protestError(
  state: ConquestState,
  province: string,
  method: ProtestMethod,
  unit?: UnitType,
): ConquestActionError | null {
  if (!policesProvince(state, province)) return 'not_commanded';
  if (unrestLevel(state.provinces[province]!) === 'calm') return 'no_protest';
  if (method === 'negotiate') return state.player.funds < -NEGOTIATION.funds! ? 'needs_funds' : null;
  const available: readonly UnitType[] = crowdUnits(state, province);
  return (unit ? available.includes(unit) : available.length) ? null : 'no_units';
}

/** Talks a protest down for funds, or clears the street by force and risks setting it on fire. */
export function applyProtest(
  state: ConquestState,
  province: string,
  method: ProtestMethod,
  named?: UnitType,
): ConquestState {
  const [rng, next] = stepRng(state);
  const unit = (named as CrowdUnit | undefined) ?? crowdUnits(state, province)[0] ?? 'police';
  const { effect: cleared, approval } = REPRESSION[unit];
  const line = state.provinces[province]!.units?.[unit];
  const backfired = method === 'repress' && rng() < backfireChance(state.player, unit, line);
  const effect = method === 'negotiate' ? NEGOTIATION : backfired ? BACKFIRE : cleared;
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
  return method === 'repress' ? shiftNation(answered, { approval }) : answered;
}
