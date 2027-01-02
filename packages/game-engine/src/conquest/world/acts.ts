import { applyEffect } from '../effects.js';
import { holdsPresidency } from '../presidency.js';
import type { ConquestEventChoice, ConquestState } from '../types.js';
import { capitalAt, nearestProvince, placeAt } from './grid.js';
import { ABROAD_ACTS } from './abroad/acts.js';
import type { AbroadActId } from './abroad/acts.js';
import { nationHere, shiftAbroad } from './abroad/state.js';
import { ATOM_ACTS } from './atom/acts.js';
import { isRuin } from './atom/state.js';
import { dispatchState } from './dispatch.js';
import { REST_GAIN, isFresh, isTooTired } from './energy.js';
import { growFaith } from './faith.js';
import { disbandGroup, protectionError, takeZone, zoneError } from './group.js';
import { MAX_ARMS, gainArms, goUnderground, hidLately } from './hiding.js';
import { isInside, shiftJail } from './jail.js';
import { JAIL_ACTS } from './jailActs.js';
import { leadsResistance } from './sides.js';
import { spotAt } from './spots.js';
import type { Spot } from './spots.js';
import { roll } from './hero.js';
import { addScene, logWorld, placeUnit, roomError, unitsWithin, updateWorld } from './state.js';
import { addScience, hasTech } from './tech.js';
import { shiftGrip } from './turf.js';
import type { WorldError } from './errors.js';
import type { AbroadShift, Faith, FieldUnitType, JailShift, ScarKind, WorldNews } from './types.js';

export type ActId =
  | 'rest'
  | 'study'
  | 'pray'
  | 'harvest'
  | 'load_ships'
  | 'visit_troops'
  | 'inspect_works'
  | 'help_migrants'
  | 'meet_people'
  | 'go_underground'
  | 'buy_arms'
  | 'steal_arms'
  | 'steal_tank'
  | 'sabotage'
  | 'raise_band'
  | 'claim_zone'
  | 'run_protection'
  | 'lie_low'
  | 'seek_amnesty'
  | 'march_for_peace'
  | 'dig_shelter'
  | 'take_iodine'
  | 'search_ruins'
  | 'work_inside'
  | 'study_inside'
  | 'win_respect'
  | 'pay_guard'
  | 'escape_jail'
  | AbroadActId;

export interface Act {
  /** Where it can be done; everywhere when missing. */
  at?: readonly Spot[];
  effect: ConquestEventChoice;
  /** What it does to a sentence. */
  jail?: JailShift;
  /** Only behind bars. */
  isInside?: boolean;
  /** Only in the country next door. */
  isAbroad?: boolean;
  /** At home, behind bars or in another country. */
  isAnywhere?: boolean;
  /** What it does to the player's name there. */
  abroad?: AbroadShift;
  /** Chance from 0 to 1 that it goes well, for what is against the law. */
  risk?: {
    chance: number;
    caught: ConquestEventChoice;
    /** What makes this player likelier to manage. */
    bonus?: (state: ConquestState) => number;
    fail?: (state: ConquestState) => ConquestState;
  };
  /** What the government sends after it. */
  answer?: readonly FieldUnitType[];
  error?: (state: ConquestState) => WorldError | null;
  /** Whether it makes sense for who the player is now; it is not offered otherwise, though it can still be done. */
  suits?: (state: ConquestState) => boolean;
  apply?: (state: ConquestState, cell: number) => ConquestState;
  news?: WorldNews;
  failure?: WorldNews;
}

/** The faith of whoever prays at a shrine. */
export const shrineFaith = (cell: number): Faith =>
  placeAt(cell)?.id === 'mezquita_palermo' ? 'muslim' : 'catholic';

const outlawOnly = (state: ConquestState): WorldError | null => (leadsResistance(state) ? null : 'not_here');
/** Whoever is outside the law and can still lead one more unit. */
const armsBuyer = (state: ConquestState): WorldError | null =>
  outlawOnly(state) ?? (state.world!.arms >= MAX_ARMS ? 'arms_full' : null);
const recruiterOnly = (state: ConquestState): WorldError | null =>
  outlawOnly(state) ?? roomError(state, 'resistance');
const armedOnly = (state: ConquestState): WorldError | null =>
  recruiterOnly(state) ?? (state.world!.arms > 0 ? null : 'needs_arms');
/** Jobs nobody imagines a president doing. */
const workerOnly = (state: ConquestState): WorldError | null =>
  holdsPresidency(state) ? 'official_office' : null;
/** Whoever governs or lives from the law has too much to lose. */
const canGoUnder = (state: ConquestState): WorldError | null => {
  if (leadsResistance(state)) return 'already_known';
  if (hidLately(state)) return 'not_ready';
  return state.player.office === 'civilian' && state.player.status === 'active' ? null : 'official_office';
};

const WANTED = 25;
/** Somebody the police already look for, or who lives outside the law. */
const isCornered = ({ player }: ConquestState): boolean =>
  player.heat >= WANTED || player.path === 'criminal';
const commandsTroops = (state: ConquestState): boolean =>
  holdsPresidency(state) || state.player.office === 'gobernador' || state.player.path === 'military';
const holdsOffice = ({ player }: ConquestState): boolean => player.office !== 'civilian';

export function scarPlace(state: ConquestState, kind: ScarKind, cell: number, turns = 3): ConquestState {
  const scars = [...state.world!.scars, { kind, cell, until: state.turn + turns }];
  return addScene(updateWorld(state, { scars }), { kind: 'blast', from: cell, at: cell });
}

export function grantAmnesty(state: ConquestState): ConquestState {
  const units = state.world!.units.filter(({ side }) => side !== 'resistance');
  return logWorld(disbandGroup(updateWorld(state, { outlaw: false, arms: 0, units })), 'amnesty');
}

/** Everything a person can do on the spot, whoever they are; each one costs an action. */
export const ACTS: Record<ActId, Act> = {
  rest: {
    isAnywhere: true,
    effect: { energy: REST_GAIN },
    error: (state) => (isFresh(state) ? 'rested' : null),
  },
  study: {
    at: ['university'],
    effect: { funds: -4, renown: 4, energy: -6 },
    apply: (state) => (holdsPresidency(state) ? addScience(state, 5) : state),
  },
  pray: {
    at: ['shrine'],
    effect: { unrest: -5, security: 3 },
    apply: (state, cell) => growFaith(state, nearestProvince(cell), shrineFaith(cell), 1),
  },
  harvest: { at: ['farm'], effect: { funds: 9, support: 1, energy: -14 }, error: workerOnly },
  load_ships: { at: ['port'], effect: { funds: 11, energy: -20 }, error: workerOnly },
  visit_troops: { at: ['base', 'naval'], effect: { security: 9, renown: 2 }, suits: commandsTroops },
  inspect_works: { at: ['oil', 'mine'], effect: { renown: 4, unrest: -3 }, suits: holdsOffice },
  help_migrants: { at: ['border'], effect: { funds: -3, renown: 5, unrest: -2, energy: -8 } },
  meet_people: { at: ['city'], effect: { funds: -2, renown: 3, support: 2, energy: -4 } },
  go_underground: { effect: { heat: 10 }, error: canGoUnder, suits: isCornered, apply: goUnderground },
  buy_arms: {
    at: ['port', 'border'],
    effect: { funds: -12, heat: 6 },
    error: armsBuyer,
    risk: { chance: 0.8, caught: { heat: 15, security: -8 } },
    apply: (state) => gainArms(state, 2),
    news: 'arms_stolen',
    failure: 'theft_failed',
  },
  steal_arms: {
    at: ['base', 'naval'],
    effect: { heat: 14, renown: 3 },
    error: armsBuyer,
    risk: { chance: 0.6, caught: { heat: 20, security: -15 } },
    apply: (state) => gainArms(state, 2),
    answer: ['police', 'gendarmerie'],
    news: 'arms_stolen',
    failure: 'theft_failed',
  },
  steal_tank: {
    at: ['base'],
    effect: { heat: 25, renown: 7 },
    error: recruiterOnly,
    risk: { chance: 0.38, caught: { heat: 25, security: -22 } },
    apply: (state, cell) => placeUnit(state, cell, { type: 'armor', side: 'resistance' }),
    answer: ['infantry', 'drone'],
    news: 'tank_stolen',
    failure: 'theft_failed',
  },
  sabotage: {
    at: ['oil', 'mine', 'naval', 'port', 'base'],
    effect: { heat: 18, renown: 2, unrest: 6, nation: { markets: -3, dollar: 1 } },
    error: outlawOnly,
    risk: { chance: 0.7, caught: { heat: 20, security: -14 } },
    apply: (state, cell) => scarPlace(state, 'sabotage', cell),
    answer: ['gendarmerie'],
    news: 'sabotaged',
    failure: 'theft_failed',
  },
  raise_band: {
    effect: { funds: -4, heat: 6 },
    error: armedOnly,
    apply: (state, cell) =>
      placeUnit(gainArms(state, -1), cell, { type: 'rebels', side: 'resistance', strength: 8 }),
    news: 'trained',
  },
  claim_zone: {
    at: ['port', 'border', 'oil', 'mine', 'farm', 'city'],
    effect: { funds: -4, heat: 6 },
    error: zoneError,
    risk: { chance: 0.78, caught: { heat: 12, security: -10 } },
    apply: (state, cell) => takeZone(state, 'resistance', cell),
    failure: 'zone_refused',
  },
  run_protection: {
    at: ['city'],
    effect: { heat: 5 },
    error: protectionError,
    risk: { chance: 0.75, caught: { heat: 12, security: -8 } },
    apply: (state, cell) => shiftGrip(state, 'resistance', nearestProvince(cell), 1),
    news: 'protection_paid',
    failure: 'zone_refused',
  },
  lie_low: { effect: { funds: -7, heat: -16 }, error: outlawOnly },
  seek_amnesty: {
    at: ['city'],
    effect: { heat: -40, renown: -8 },
    error: (state) => (state.world!.outlaw && state.player.status === 'active' ? null : 'not_here'),
    apply: grantAmnesty,
  },
  ...ATOM_ACTS,
  ...JAIL_ACTS,
  ...ABROAD_ACTS,
};
export const ACT_IDS = Object.keys(ACTS) as ActId[];

/** Soldiers standing guard make stealing from them harder. */
function chanceOf(state: ConquestState, act: Act, cell: number): number {
  const guards = unitsWithin(state, cell, 1).filter(({ side }) => side === 'state').length;
  const skill = ['criminal', 'spy', 'military'].includes(state.player.path) ? state.player.rank * 0.05 : 0;
  return Math.min(
    0.95,
    act.risk!.chance + skill + (act.risk!.bonus?.(state) ?? 0) - guards * 0.12 - state.player.heat / 400,
  );
}

export function actOdds(state: ConquestState, id: ActId): number | null {
  return ACTS[id].risk ? Math.max(0.05, chanceOf(state, ACTS[id], state.world!.hero.cell)) : null;
}

/** Some things are done at home, others across the border and others between four walls. */
function isWithinReach(state: ConquestState, act: Act): boolean {
  if (act.isAnywhere) return true;
  if (isInside(state) || act.isInside) return isInside(state) === !!act.isInside;
  return (nationHere(state) !== null) === !!act.isAbroad;
}

export function actError(state: ConquestState, id: ActId): WorldError | null {
  const { at, effect, error } = ACTS[id];
  if (!isWithinReach(state, ACTS[id])) return 'not_here';
  const spot = spotAt(state.world!.hero.cell);
  if (at && (!spot || !at.includes(spot))) return 'not_here';
  if (at && id !== 'search_ruins' && isRuin(state, state.world!.hero.cell)) return 'ruined';
  const refused = error?.(state) ?? (state.player.funds < -(effect.funds ?? 0) ? 'needs_funds' : null);
  return refused ?? (isTooTired(state, -(effect.energy ?? 0)) ? 'needs_energy' : null);
}

/** What is missing for something that does belong here, for the player to know what to look for. */
const WITHIN_REACH: readonly WorldError[] = [
  'needs_funds',
  'needs_energy',
  'needs_arms',
  'needs_fame',
  'needs_residency',
  'needs_leadership',
];

/** What can be done where the player stands, affordable or not. */
export const actsHere = (state: ConquestState): ActId[] =>
  ACT_IDS.filter((id) => {
    const error = actError(state, id);
    return error === null || WITHIN_REACH.includes(error);
  });

export const suitsPlayer = (state: ConquestState, id: ActId): boolean => ACTS[id].suits?.(state) ?? true;

/** Of what can be done here, what somebody in the player's place would think of. */
export const actsOffered = (state: ConquestState): ActId[] =>
  actsHere(state).filter((id) => suitsPlayer(state, id));

/** The computer's president answers with the force it has: drones only when the country makes them. */
function answerAct(state: ConquestState, answer: readonly FieldUnitType[], cell: number): ConquestState {
  const [luck, rolled] = roll(state);
  const ready = answer.filter((type) => type !== 'drone' || hasTech(state, 'drones'));
  return dispatchState(rolled, ready[Math.floor(luck * ready.length)]!, cell);
}

const newsPlace = (state: ConquestState, province: string) => {
  const nation = nationHere(state);
  return nation ? { nation } : { province };
};

export function performAct(state: ConquestState, id: ActId): ConquestState {
  const act = ACTS[id];
  const { cell } = state.world!.hero;
  const province = capitalAt(cell) ?? nearestProvince(cell);
  const [luck, rolled] = roll(state);
  const isCaught = !!act.risk && luck > Math.max(0.05, chanceOf(state, act, cell));
  const paid = applyEffect(rolled, province, isCaught ? act.risk!.caught : act.effect);
  const served = act.jail && !isCaught ? shiftJail(paid, act.jail) : paid;
  const known = act.abroad && !isCaught ? shiftAbroad(served, nationHere(state)!, act.abroad) : served;
  const done = (isCaught ? act.risk!.fail?.(known) : act.apply?.(known, cell)) ?? known;
  const news = isCaught ? act.failure : act.news;
  const told = news ? logWorld(done, news, newsPlace(state, province)) : done;
  return act.answer ? answerAct(told, act.answer, cell) : told;
}
