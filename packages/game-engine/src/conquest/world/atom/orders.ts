import { shiftNation } from '../../economy.js';
import { holdsPresidency } from '../../presidency.js';
import { stepRng } from '../../support.js';
import type { ConquestState } from '../../types.js';
import { inForce } from '../decrees.js';
import type { WorldError } from '../errors.js';
import { BORDERING_NATIONS } from '../grid.js';
import { logWorld, updateWorld } from '../state.js';
import { hasTech } from '../tech.js';
import { coolStandoff } from './brink.js';
import { soundSiren } from './cards.js';
import { ableNations, areRivals } from './powers.js';
import { dismantle, outrage, programmeHold, testBomb, worldFeels } from './programme.js';
import type { Hold } from './programme.js';
import { READY, atomOf, shiftAtom, updateAtom } from './state.js';
import { launchAt, strikeNation } from './strike.js';

export const ATOM_MOVES = [
  'leave_treaty',
  'join_treaty',
  'start',
  'push',
  'test',
  'assemble',
  'launch',
  'dismantle',
  'mediate',
] as const;
export type AtomMove = (typeof ATOM_MOVES)[number];

/** Money each step takes; the programme also eats the country's reserves every turn. */
export const ATOM_COST: Partial<Record<AtomMove, number>> = {
  start: 45,
  push: 16,
  test: 35,
  assemble: 28,
  mediate: 8,
};

export const MAX_WARHEADS = 5;
/** Turns before the same step can be taken again. */
const REST: Partial<Record<AtomMove, number>> = {
  push: 1,
  assemble: 3,
  test: 2,
  mediate: 2,
  leave_treaty: 6,
};
const restKey = (move: AtomMove): string => `atom:${move}`;

/** Everything that has to be true at once before the button works. */
export const LAUNCH_NEEDS = [
  'warhead',
  'reach',
  'war',
  'long_war',
  'alarm',
  'mobilized',
  'cornered',
] as const;
export type LaunchNeed = (typeof LAUNCH_NEEDS)[number];
const LONG_WAR = 3;
const LAUNCH_ALARM = 45;
const CORNERED_SCORE = -20;

export function missingToLaunch(state: ConquestState, nation: string): LaunchNeed[] {
  const { warheads, alarm, ruins } = atomOf(state);
  const war = state.world!.wars.find((other) => other.nation === nation);
  const isMet: Record<LaunchNeed, boolean> = {
    warhead: warheads > 0,
    reach: hasTech(state, 'ballistic_missiles') || BORDERING_NATIONS.includes(nation),
    war: !!war,
    long_war: !!war && state.turn - war.since >= LONG_WAR,
    alarm: alarm >= LAUNCH_ALARM,
    mobilized: inForce(state, 'mobilization'),
    cornered: ruins.length > 0 || (!!war && war.score <= CORNERED_SCORE),
  };
  return LAUNCH_NEEDS.filter((need) => !isMet[need]);
}

const HOLD_ERRORS = {
  no_design: 'needs_tech',
  no_reserves: 'no_reserves',
  no_president: 'not_president',
  ready: 'in_force',
} as const satisfies Record<Hold, WorldError>;

/** Money cannot hurry what is missing a design or the reserves to pay for it. */
function pushError(state: ConquestState): WorldError | null {
  if (atomOf(state).progress === null) return 'no_programme';
  const hold = programmeHold(state);
  return hold && HOLD_ERRORS[hold];
}

function stepError(state: ConquestState, move: AtomMove, nation?: string): WorldError | null {
  const { treaty, progress, warheads, tested, standoff, alarm, lost } = atomOf(state);
  switch (move) {
    case 'leave_treaty':
      return treaty ? null : 'no_treaty';
    case 'join_treaty':
      if (treaty) return 'has_treaty';
      return progress === null && !warheads ? null : 'in_force';
    case 'start':
      if (progress !== null) return 'in_force';
      return hasTech(state, 'enrichment') ? null : 'needs_tech';
    case 'push':
      return pushError(state);
    case 'test':
      if (progress === null) return 'no_programme';
      return progress < READY || tested ? 'not_ready' : null;
    case 'assemble':
      if (!tested) return 'no_programme';
      return warheads >= MAX_WARHEADS ? 'too_many_units' : null;
    case 'launch':
      if (!nation || lost.includes(nation)) return 'bad_choice';
      if (!warheads) return 'no_warhead';
      return missingToLaunch(state, nation).length ? 'not_justified' : null;
    case 'dismantle':
      return progress === null && !warheads ? 'no_programme' : null;
    case 'mediate':
      return standoff || alarm >= 30 ? null : 'calm_world';
  }
}

export function atomError(state: ConquestState, move: AtomMove, nation?: string): WorldError | null {
  if (!holdsPresidency(state)) return 'not_president';
  const rest = REST[move];
  const last = state.world!.dealt[restKey(move)];
  const error = stepError(state, move, nation);
  if (error) return error;
  if (rest && last !== undefined && state.turn - last < rest) return 'not_ready';
  return state.player.funds < (ATOM_COST[move] ?? 0) ? 'needs_funds' : null;
}

const DEAD_HAND = 0.9;
const PATRON_REPLY = 0.35;

/** An armed victim answers from under the rubble; an unarmed one may have a friend that does. */
function reprisal(state: ConquestState, victim: string): ConquestState {
  const [rng, rolled] = stepRng(state);
  const able = ableNations(state);
  if (able.includes(victim)) return rng() < DEAD_HAND ? launchAt(rolled, victim) : rolled;
  const patron = able.find((id) => id !== victim && !areRivals(id, victim));
  return patron && rng() < PATRON_REPLY ? launchAt(rolled, patron) : rolled;
}

/** Argentina uses the bomb. Nothing goes back to how it was. */
export function launchBomb(state: ConquestState, nation: string): ConquestState {
  const { warheads, used } = atomOf(state);
  const fired = updateAtom(state, { warheads: warheads - 1, used: used + 1 });
  const answered = reprisal(fired, nation);
  const struck = strikeNation(answered, nation);
  return shiftNation(outrage(struck, -55), { approval: -10, unrest: 10, dollar: 8, markets: -20 });
}

const TALKS_CHANCE = 0.6;

export function mediate(state: ConquestState, chance = TALKS_CHANCE): ConquestState {
  const [rng, rolled] = stepRng(state);
  const calmer = shiftAtom(rolled, { alarm: -7 });
  return rng() < chance ? coolStandoff(calmer) : calmer;
}

function carryStep(state: ConquestState, move: AtomMove, nation?: string): ConquestState {
  const { warheads } = atomOf(state);
  switch (move) {
    case 'leave_treaty':
      return logWorld(
        shiftAtom(worldFeels(updateAtom(state, { treaty: false }), -8), { alarm: 5, suspicion: 15 }),
        'treaty_left',
      );
    case 'join_treaty':
      return logWorld(
        shiftAtom(worldFeels(updateAtom(state, { treaty: true }), 8), { alarm: -5, suspicion: -20 }),
        'treaty_joined',
      );
    case 'start':
      return logWorld(updateAtom(state, { progress: 0, isExposed: false }), 'atom_started');
    case 'push':
      return shiftAtom(state, { progress: 8, suspicion: 6 });
    case 'test':
      return testBomb(state);
    case 'assemble':
      return shiftNation(shiftAtom(updateAtom(state, { warheads: warheads + 1 }), { alarm: 4 }), {
        reserves: -4,
      });
    case 'launch':
      return launchBomb(state, nation!);
    case 'dismantle':
      return dismantle(state);
    case 'mediate':
      return mediate(state);
  }
}

export function conductAtom(state: ConquestState, move: AtomMove, nation?: string): ConquestState {
  const { player, world, turn } = state;
  const paid = { ...state, player: { ...player, funds: player.funds - (ATOM_COST[move] ?? 0) } };
  const noted = REST[move] ? updateWorld(paid, { dealt: { ...world!.dealt, [restKey(move)]: turn } }) : paid;
  const moved = carryStep(noted, move, nation);
  return atomOf(state).incoming ? moved : soundSiren(moved);
}
