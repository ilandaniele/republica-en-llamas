import { CAPITAL } from '../constants.js';
import { existsBy } from '../scenarios.js';
import type { ConquestState } from '../types.js';
import { MAX_GRIP, gripIn, grippedBy, protectionIncome, withGrip } from './grip.js';
import { STARTING_ARMS, gainArms } from './hiding.js';
import { RESPECT_TO_LEAD, jailOf } from './jail.js';
import { rivalName } from './rivals.js';
import { CITIES, PLACES, capitalAt, capitalCell, cellDistance, nearestProvince } from './grid.js';
import { leadsResistance } from './sides.js';
import { spotAt } from './spots.js';
import type { Spot } from './spots.js';
import { logWorld, placeUnit, unitsOf, updateWorld } from './state.js';
import type { WorldError } from './errors.js';
import { UNIT_PROFILES } from './units.js';
import type { ArmedGroup, FieldUnit, FieldUnitType, GroupKind } from './types.js';

export const GROUP_KINDS: readonly GroupKind[] = ['cartel', 'guerrilla'];
export const GROUP_COST = 15;
/** Behind bars, people come cheaper than weapons. */
const GROUP_COST_INSIDE = 5;
export const groupCost = (state: ConquestState): number => (jailOf(state) ? GROUP_COST_INSIDE : GROUP_COST);
export const MAX_GROUP_NAME = 24;

/** The armies a group can have: the player's, or the one the computer raises against the state. */
export type GroupSide = 'resistance' | 'rebels';

/** What each kind of place pays a turn to whoever holds it. */
export const ZONE_RENT: Record<GroupKind, Partial<Record<Spot, number>>> = {
  cartel: { port: 4, border: 4, oil: 3, mine: 2, city: 2, farm: 2 },
  guerrilla: { port: 2, border: 2, oil: 3, mine: 3, city: 2, farm: 3 },
};
/** How much attention every zone draws a turn. */
const ZONE_HEAT: Record<GroupKind, number> = { cartel: 1, guerrilla: 0.5 };
const GRIP_HEAT = 0.5;
/** What each kind can put in the field besides its bands, bought abroad and without the state's inventions. */
const GROUP_FORCES: Record<GroupKind, readonly FieldUnitType[]> = {
  cartel: ['rebels', 'armor', 'drone'],
  guerrilla: ['rebels', 'artillery'],
};

export const groupOf = (state: ConquestState, side: GroupSide): ArmedGroup | undefined =>
  side === 'resistance' ? state.world!.group : state.world!.rival;

export const zonesOf = (state: ConquestState, side: GroupSide): readonly number[] =>
  groupOf(state, side)?.zones ?? [];

/** Ground a group can live from: a place with a name whose province is not decided there. */
export function isZone(cell: number): boolean {
  const spot = spotAt(cell);
  return !!spot && spot in ZONE_RENT.cartel && capitalAt(cell) === null;
}

export const ZONES: readonly number[] = [...PLACES, ...CITIES].map(({ cell }) => cell).filter(isZone);

/** The ground closest to a point that a group could live from. */
export const nearestZone = (from: number): number =>
  [...ZONES].sort((a, b) => cellDistance(from, a) - cellDistance(from, b) || a - b)[0]!;

const slotOf = (side: GroupSide) => (side === 'resistance' ? 'group' : 'rival');
const setZones = (state: ConquestState, side: GroupSide, zones: number[]): ConquestState =>
  updateWorld(state, { [slotOf(side)]: { ...groupOf(state, side)!, zones } });

const otherSide = (side: GroupSide): GroupSide => (side === 'resistance' ? 'rebels' : 'resistance');

/** Whoever is driven out of a place keeps a few corners around it. */
export function loseZone(state: ConquestState, side: GroupSide, cell: number): ConquestState {
  const zones = zonesOf(state, side);
  if (!zones.includes(cell)) return state;
  const province = nearestProvince(cell);
  const group = groupOf(state, side)!;
  const beaten = { ...group, zones: zones.filter((zone) => zone !== cell) };
  const left = updateWorld(state, {
    [slotOf(side)]: withGrip(beaten, province, Math.max(1, gripIn(group, province))),
  });
  return logWorld(left, side === 'resistance' ? 'zone_lost' : 'zone_freed', { province });
}

/** A zone answers to one group at a time: taking it throws the other out. */
export function takeZone(state: ConquestState, side: GroupSide, cell: number): ConquestState {
  const group = groupOf(state, side);
  if (!group || !isZone(cell) || group.zones.includes(cell)) return state;
  const cleared = loseZone(state, otherSide(side), cell);
  const taken = setZones(cleared, side, [...group.zones, cell]);
  return logWorld(taken, side === 'resistance' ? 'zone_taken' : 'rival_zone', {
    province: nearestProvince(cell),
  });
}

const guards = (state: ConquestState, cell: number): boolean =>
  unitsOf(state, 'state').some((unit) => cellDistance(unit.cell, cell) <= 1);

/** Why the player cannot take the ground they stand on, if they cannot. */
export function zoneError(state: ConquestState): WorldError | null {
  const { hero, group } = state.world!;
  if (!group || !leadsResistance(state) || !isZone(hero.cell) || group.zones.includes(hero.cell))
    return 'not_here';
  return guards(state, hero.cell) ? 'guarded' : null;
}

/** Why the shops of the city the player is in would not pay them yet. */
export function protectionError(state: ConquestState): WorldError | null {
  const { hero, group } = state.world!;
  if (group?.kind !== 'cartel' || !leadsResistance(state)) return 'not_here';
  if (gripIn(group, nearestProvince(hero.cell)) >= MAX_GRIP) return 'in_force';
  return guards(state, hero.cell) ? 'guarded' : null;
}

export function foundError(state: ConquestState): WorldError | null {
  const jail = jailOf(state);
  if (state.world!.group) return 'in_force';
  if (!jail && !leadsResistance(state)) return 'not_here';
  if (jail && jail.respect < RESPECT_TO_LEAD) return 'needs_respect';
  return state.player.funds < groupCost(state) ? 'needs_funds' : null;
}

const CAPITAL_GUARD: readonly FieldUnitType[] = ['infantry', 'police', 'armor'];

/** The government knows what an organisation with a name is after, and garrisons the seat of power. */
export const guardCapital = (state: ConquestState): ConquestState =>
  CAPITAL_GUARD.reduce((next, type) => placeUnit(next, capitalCell(CAPITAL), { type, side: 'state' }), state);

export function foundGroup(state: ConquestState, kind: GroupKind, name: string): ConquestState {
  const { player } = state;
  const paid = { ...state, player: { ...player, funds: player.funds - groupCost(state) } };
  const founded = logWorld(updateWorld(paid, { group: { kind, name, zones: [] } }), 'group_founded');
  return guardCapital(jailOf(state) ? leadFromInside(founded) : founded);
}

/** Orders cross the wall: a band waits outside and the first corners already pay. */
function leadFromInside(state: ConquestState): ConquestState {
  const { hero, group } = state.world!;
  const armed = updateWorld(gainArms(state, STARTING_ARMS), {
    outlaw: true,
    group: withGrip(group!, nearestProvince(hero.cell), 1),
  });
  return placeUnit(armed, nearestZone(hero.cell), { type: 'rebels', side: 'resistance', strength: 8 });
}

/** What the group's zones bring in every turn. */
export const zoneIncome = ({ kind, zones }: ArmedGroup): number =>
  zones.reduce((sum, cell) => sum + (ZONE_RENT[kind][spotAt(cell)!] ?? 0), 0);

/** Where a group can gather people in a province: its capital, or any ground it holds there. */
export function musterCell(state: ConquestState, province: string): number | undefined {
  if (state.provinces[province]!.force === 'resistance') return capitalCell(province);
  return zonesOf(state, 'resistance').find((cell) => nearestProvince(cell) === province);
}

/** Before this there were none for sale. */
const FIRST_SMUGGLED_DRONE = 2010;

export function groupForces(state: ConquestState): readonly FieldUnitType[] {
  const { group } = state.world!;
  if (!group) return ['rebels'];
  const forces = GROUP_FORCES[group.kind];
  return existsBy(state, FIRST_SMUGGLED_DRONE) ? forces : forces.filter((type) => type !== 'drone');
}

const onFoot = (state: ConquestState, side: FieldUnit['side']): FieldUnit[] =>
  unitsOf(state, side).filter(({ type }) => UNIT_PROFILES[type].holds);

/** Whoever has people on the ground at the end of the turn keeps it. */
function settleGround(state: ConquestState, side: GroupSide): ConquestState {
  const group = groupOf(state, side);
  if (!group || (side === 'rebels' && !group.zones.length)) return state;
  const held = onFoot(state, side).reduce((next, { cell }) => takeZone(next, side, cell), state);
  const patrolled = new Set(onFoot(held, 'state').map(({ cell }) => cell));
  return zonesOf(held, side)
    .filter((cell) => patrolled.has(cell))
    .reduce((next, cell) => loseZone(next, side, cell), held);
}

/** The zones pay, and the more there are, the harder it is to go unnoticed. */
function collectRent(state: ConquestState): ConquestState {
  const { player, world } = state;
  if (!world!.group || !leadsResistance(state)) return state;
  const { kind, zones } = world!.group;
  return {
    ...state,
    player: {
      ...player,
      funds: player.funds + zoneIncome(world!.group) + protectionIncome(world!.group),
      heat: Math.min(
        100,
        player.heat + Math.round(zones.length * ZONE_HEAT[kind] + grippedBy(world!.group).length * GRIP_HEAT),
      ),
    },
  };
}

/** A rival without ground or people is a story of the past. */
function closeRival(state: ConquestState): ConquestState {
  const { rival, ...world } = state.world!;
  if (!rival || rival.zones.length || grippedBy(rival).length || unitsOf(state, 'rebels').length)
    return state;
  return logWorld({ ...state, world }, 'rival_over');
}

/** Somebody else, or the gang that only sold on the corners, gathers people and takes a place. */
export function raiseRival(state: ConquestState, cell: number, bands: number): ConquestState {
  const { rival } = state.world!;
  if (rival?.zones.length) return state;
  const risen = rival
    ? state
    : logWorld(
        updateWorld(state, { rival: { kind: 'cartel', name: rivalName(state), zones: [] } }),
        'rival_rises',
        {
          province: nearestProvince(cell),
        },
      );
  return Array.from({ length: bands }).reduce<ConquestState>(
    (next) => placeUnit(next, cell, { type: 'rebels', side: 'rebels', strength: 7 }),
    takeZone(risen, 'rebels', cell),
  );
}

/** Closing the turn, the ground changes hands and pays whoever holds it. */
export const runZones = (state: ConquestState): ConquestState =>
  closeRival(collectRent(settleGround(settleGround(state, 'rebels'), 'resistance')));

/** With a pardon, or in office, the group is no more. */
export function disbandGroup(state: ConquestState): ConquestState {
  const { group: _group, ...world } = state.world!;
  return { ...state, world };
}
