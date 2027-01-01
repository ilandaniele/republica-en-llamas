import { clamp } from '../../utils.js';
import { CONQUEST_PROVINCE_IDS } from '../constants.js';
import { holdsPresidency } from '../presidency.js';
import { keepStrongest } from '../forces.js';
import { stepRng, withProvince } from '../support.js';
import type { ConquestState } from '../types.js';
import { seatProvince } from './atom/state.js';
import { attackTarget, isInRange, shiftWar } from './battle.js';
import { canRefit, commandsUnit } from './command.js';
import { inForce } from './decrees.js';
import { ZONES, disbandGroup, zonesOf } from './group.js';
import { isStateMovedByAi } from './dispatch.js';
import {
  BORDERING_NATIONS,
  CITIES,
  adjacentCells,
  capitalCell,
  cellDistance,
  foreignCityCell,
  isAbroad,
  isSea,
  nearestCell,
  nearestProvince,
} from './grid.js';
import { marchUnit } from './march.js';
import { isHidden } from './movement.js';
import { nationOf, withTreaty } from './nations.js';
import { hasTech } from './tech.js';
import {
  changeUnit,
  clearTarget,
  findUnit,
  freeCellNear,
  isBesieged,
  placeUnit,
  unitsOf,
  updateWorld,
} from './state.js';
import { MAX_STRENGTH, UNIT_PROFILES } from './units.js';
import type { ConquestWorld, FieldUnit, FieldUnitType, War } from './types.js';

const REFIT = 3;
/** What good supply lines add for the state. */
const LOGISTICS_REFIT = 2;
const HELP_PER_ALLY = 2;
const MAX_ALLY_HELP = 6;
const SIEGE_LOSS = 1;
const SIEGE_UNREST = 5;
const OCCUPIED_TOWN_UNREST = 3;
const HUNT_REACH = 26;
/** In peacetime the army leaves its barracks only for trouble close by; a wanted leader draws it from further. */
const PATROL_REACH = 6;
const HEAT_PER_CELL = 10;
/** How far a rival organisation spreads, and how much ground it wants. */
const RIVAL_REACH = 8;
const RIVAL_ZONES = 6;
const RIVAL_MUSTER = 0.07;
const HUNTED_HEAT = 35;

/** Every unit rests: it can move and fight again, and refits where its side is safe. */
export function restUnits(state: ConquestState): ConquestState {
  const supply = hasTech(state, 'logistics') ? LOGISTICS_REFIT : 0;
  const units = state.world!.units.map((unit) => {
    const refit = REFIT + (unit.side === 'state' ? supply : 0);
    const { trail: _trail, ...rested } = unit;
    const strength = canRefit(state, unit) ? Math.min(MAX_STRENGTH, unit.strength + refit) : unit.strength;
    return { ...rested, strength, moves: UNIT_PROFILES[unit.type].moves, hasFought: false };
  });
  return updateWorld(state, { units });
}

/** Columns the player sent far away keep walking. */
export function continueMarches(state: ConquestState): ConquestState {
  return state
    .world!.units.filter((unit) => unit.target !== undefined && commandsUnit(state, unit))
    .reduce((next, { id, target }) => (findUnit(next, id) ? marchUnit(next, id, target!) : next), state);
}

const closest = (from: number, cells: readonly number[]): number | undefined =>
  [...cells].sort((a, b) => cellDistance(from, a) - cellDistance(from, b) || a - b)[0];

function enemyCells(state: ConquestState, unit: FieldUnit): number[] {
  return state
    .world!.units.filter((other) => other.side !== unit.side && !isHidden(state, other, unit.side))
    .map(({ cell }) => cell);
}

/** Cities held by others, the thinly guarded ones first in line. */
function hostileCities(state: ConquestState, unit: FieldUnit): number[] {
  return CONQUEST_PROVINCE_IDS.filter((id) => state.provinces[id]!.force !== unit.side).map(capitalCell);
}

/** How far the state looks for enemies: everywhere near once the war is in the open. */
function stateReach({ player, warMode, world }: ConquestState): number {
  const isOpenWar = player.status === 'resistance' || warMode || world!.wars.length > 0;
  return isOpenWar ? HUNT_REACH : PATROL_REACH + player.heat / HEAT_PER_CELL;
}

/** An organisation spreads over the ground around it before it goes for a capital. */
function freeGround(state: ConquestState, unit: FieldUnit): number | undefined {
  const held = zonesOf(state, 'rebels');
  if (unit.side !== 'rebels' || !state.world!.rival || held.length >= RIVAL_ZONES) return undefined;
  return closest(
    unit.cell,
    ZONES.filter((cell) => !held.includes(cell) && cellDistance(unit.cell, cell) <= RIVAL_REACH),
  );
}

/** Where a unit nobody commands wants to be. */
function objective(state: ConquestState, unit: FieldUnit): number | undefined {
  const enemies = enemyCells(state, unit).filter((cell) => attackTarget(state, unit, cell));
  const inRange = closest(
    unit.cell,
    enemies.filter((cell) => isInRange(unit, cell)),
  );
  if (inRange !== undefined) return inRange;
  const reach = unit.side === 'state' ? stateReach(state) : HUNT_REACH;
  const nearEnemy = closest(
    unit.cell,
    enemies.filter((cell) => cellDistance(unit.cell, cell) <= reach),
  );
  if (unit.side === 'state') {
    const seized = closest(
      unit.cell,
      [...zonesOf(state, 'resistance'), ...zonesOf(state, 'rebels')].filter(
        (cell) => cellDistance(unit.cell, cell) <= reach,
      ),
    );
    const lost = closest(
      unit.cell,
      hostileCities(state, unit).filter((cell) => cellDistance(unit.cell, cell) <= HUNT_REACH),
    );
    return unit.target ?? nearEnemy ?? seized ?? lost;
  }
  if (unit.strength <= 3) return undefined;
  const { domain } = UNIT_PROFILES[unit.type];
  if (domain === 'sea') return nearEnemy ?? coastalPrey(unit);
  return freeGround(state, unit) ?? closest(unit.cell, hostileCities(state, unit)) ?? nearEnemy;
}

const COASTS = CITIES.flatMap(({ cell }) => {
  const water = adjacentCells(cell).find(isSea);
  return water === undefined ? [] : [water];
});
const coastalPrey = (unit: FieldUnit): number | undefined => closest(unit.cell, COASTS);

function orderUnit(state: ConquestState, id: number): ConquestState {
  const unit = findUnit(state, id);
  if (!unit) return state;
  const goal = objective(state, unit);
  if (goal === undefined || goal === unit.cell) return state;
  return marchUnit(state, id, goal);
}

/** The armies nobody at the table commands: rebels, invaders and, under another president, the state's. */
export function runArmies(state: ConquestState): ConquestState {
  const ids = state
    .world!.units.filter(
      ({ id, side }) => side === 'rebels' || side === 'foreign' || isStateMovedByAi(state, id),
    )
    .map(({ id }) => id);
  return ids.reduce(orderUnit, state);
}

/** Provinces in rebel hands keep putting bands in the field, in step with how angry they are. */
function musterRebels(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  const spread = zonesOf(rolled, 'rebels').reduce(
    (next, cell) =>
      rng() > RIVAL_MUSTER || unitsOf(next, 'rebels').length >= 6
        ? next
        : placeUnit(next, cell, { type: 'rebels', side: 'rebels', strength: 7 }),
    rolled,
  );
  return CONQUEST_PROVINCE_IDS.filter((id) => state.provinces[id]!.force === 'rebels').reduce((next, id) => {
    const { unrest } = next.provinces[id]!;
    if (rng() > 0.12 + unrest / 400 || unitsOf(next, 'rebels').length >= 6) return next;
    return placeUnit(next, capitalCell(id), { type: 'rebels', side: 'rebels', strength: 7 });
  }, spread);
}

/** Turns between landings: a power can keep them coming every turn. */
const invasionPace = (power: number): number => (power >= 6 ? 1 : 2);

function invaderOf(power: number, luck: number): FieldUnitType {
  if (power >= 6 && luck < 0.2) return 'artillery';
  return luck < 0.25 + power / 25 ? 'armor' : 'infantry';
}

/** A bordering enemy comes over land; the rest come by sea, with ships and a landing now and then. */
function invade(state: ConquestState, { nation, since }: War): ConquestState {
  const { power } = nationOf(nation);
  if ((state.turn - since) % invasionPace(power)) return state;
  const [rng, rolled] = stepRng(state);
  if (unitsOf(rolled, 'foreign').length >= 3 + Math.floor(power / 2)) return rolled;
  if (BORDERING_NATIONS.includes(nation)) {
    if (inForce(rolled, 'close_borders') && rng() < 0.35) return rolled;
    const type = invaderOf(power, rng());
    return placeUnit(rolled, foreignCityCell(nation)!, { type, side: 'foreign', nation });
  }
  const landing = COASTS[Math.floor(rng() * COASTS.length)]!;
  const offshore = nearestCell(landing, (cell) => isSea(cell) && cellDistance(cell, landing) >= 5)!;
  if (rng() < 0.55) {
    const type = rng() < 0.3 ? 'submarine' : 'warship';
    return placeUnit(rolled, offshore, { type, side: 'foreign', nation });
  }
  return placeUnit(rolled, landing, { type: 'infantry', side: 'foreign', nation, strength: 7 });
}

/** A president of the computer raises what the country needs when it falls behind. */
function reinforceState(state: ConquestState): ConquestState {
  const seat = seatProvince(state);
  if (holdsPresidency(state) || state.provinces[seat]!.force !== 'state' || state.turn % 2) return state;
  const enemies = state.world!.units.filter(({ side }) => side !== 'state').length;
  const lost = CONQUEST_PROVINCE_IDS.filter((id) => state.provinces[id]!.force !== 'state').length;
  if (enemies + lost < 1 || unitsOf(state, 'state').length >= 7 + Math.ceil(enemies / 2)) return state;
  return placeUnit(state, capitalCell(seat), {
    type: state.turn % 4 ? 'armor' : 'infantry',
    side: 'state',
  });
}

/** Countries with a defence pact or a base here lean on whoever is at war with Argentina. */
function allyHelp(state: ConquestState): ConquestState {
  const allies = new Set([...withTreaty(state, 'defense'), ...withTreaty(state, 'base')]).size;
  const help = Math.min(MAX_ALLY_HELP, allies * HELP_PER_ALLY);
  return help ? state.world!.wars.reduce((next, { nation }) => shiftWar(next, nation, help), state) : state;
}

export function musterArmies(state: ConquestState): ConquestState {
  const rebels = allyHelp(musterRebels(state));
  return reinforceState(rebels.world!.wars.reduce(invade, rebels));
}

/** Besieged cities lose people and patience, and towns under a foreign flag grow angry. */
export function runSieges(state: ConquestState): ConquestState {
  const besieged = CONQUEST_PROVINCE_IDS.reduce((next, id) => {
    const cell = capitalCell(id);
    const { force } = next.provinces[id]!;
    if (!isBesieged(next, cell, force)) return next;
    const scars = [
      ...next.world!.scars.filter((scar) => scar.kind !== 'siege' || scar.cell !== cell),
      { kind: 'siege' as const, cell, until: next.turn + 1 },
    ];
    return updateWorld(
      withProvince(next, id, (p) => ({
        ...keepStrongest(p, Math.max(1, p.troops - SIEGE_LOSS)),
        unrest: clamp(p.unrest + SIEGE_UNREST, 0, 100),
      })),
      { scars },
    );
  }, state);
  return CITIES.filter(({ id, province }) => id !== province).reduce((next, { cell, province }) => {
    const holder = next.world!.units.find((unit) => unit.cell === cell);
    const isOccupied = holder && holder.side !== next.provinces[province]!.force;
    return isOccupied
      ? withProvince(next, province, (p) => ({ unrest: clamp(p.unrest + OCCUPIED_TOWN_UNREST, 0, 100) }))
      : next;
  }, besieged);
}

/** Whether the state has caught up with a wanted rebel. */
export function isCornered(state: ConquestState): boolean {
  const { hero, outlaw, units, jail } = state.world!;
  if (!outlaw || jail || state.player.status !== 'active' || state.player.heat < HUNTED_HEAT) return false;
  return units.some((unit) => unit.side === 'state' && cellDistance(unit.cell, hero.cell) <= 1);
}

/** With no war left, nobody has business on foreign soil: whoever is still there goes back to barracks. */
export function recallArmies(state: ConquestState): ConquestState {
  if (state.world!.wars.length) return state;
  return unitsOf(state, 'state')
    .filter(({ cell }) => isAbroad(cell))
    .reduce((next, unit) => {
      const cell = freeCellNear(next, unit, capitalCell(nearestProvince(unit.cell)));
      return cell === null ? next : changeUnit(clearTarget(next, unit.id), unit.id, { cell, trail: [] });
    }, state);
}

/** A change of regime moves every flag: the units follow the provinces they came from. */
export function alignFlags(state: ConquestState): ConquestState {
  const world = state.world!;
  const forces = new Set(Object.values(state.provinces).map(({ force }) => force));
  const isPresident = holdsPresidency(state);
  const reflag = (unit: FieldUnit): FieldUnit => {
    if (unit.side === 'state' && !forces.has('state')) return { ...unit, side: 'rebels' };
    if (unit.side === 'resistance' && isPresident) return { ...unit, side: 'state' };
    return unit;
  };
  if (!world.units.some((unit) => reflag(unit) !== unit) && !(world.outlaw && isPresident)) return state;
  const aligned = updateWorld(state, {
    units: world.units.map(reflag),
    outlaw: world.outlaw && !isPresident,
  });
  return isPresident ? disbandGroup(aligned) : aligned;
}

/** Whether a unit got where it was going, or next to it because one of its own is already there. */
function hasArrived({ units }: ConquestWorld, { id, side, cell, target }: FieldUnit): boolean {
  if (target === undefined || target === cell) return target === cell;
  const isTaken = units.some((other) => other.id !== id && other.side === side && other.cell === target);
  return isTaken && cellDistance(cell, target) <= 1;
}

/** Marching orders lapse once they are carried out. */
export function clearArrivals(state: ConquestState): ConquestState {
  return state
    .world!.units.filter((unit) => hasArrived(state.world!, unit))
    .reduce((next, { id }) => clearTarget(next, id), state);
}
