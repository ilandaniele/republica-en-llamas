import { clamp } from '../../utils.js';
import { keepStrongest, muster } from '../forces.js';
import { stepRng, withProvince } from '../support.js';
import type { ConquestState, UnitType } from '../types.js';
import { inForce } from './decrees.js';
import { leadsPlayerSide } from './sides.js';
import {
  adjacentCells,
  capitalAt,
  cellDistance,
  foreignCityAt,
  isSea,
  nearestProvince,
  terrainAt,
} from './grid.js';
import { areEnemies, isHidden, isHostileCity, unitAt } from './movement.js';
import { addScene, changeUnit, clearTarget, hurtUnit, logWorld, removeUnit, updateWorld } from './state.js';
import { MAX_STRENGTH, TERRAIN_EDGE, UNIT_PROFILES } from './units.js';
import type { FieldUnit } from './types.js';

const EVEN_DAMAGE = 3.4;
const POWER_SCALE = 17;
/** A garrison behind its streets, and what every troop in it adds. */
const GARRISON_POWER = 15;
const POWER_PER_TROOP = 1.1;
const DAMAGE_PER_TROOP = 2.5;
const SWARM_WEAR = 4;
const NEW_GARRISON = 2;
const SHELLING_UNREST = 4;
const WAR_SCORE = { kill: 8, city: 20, foreignCity: 30, hit: 3 } as const;

const has = (state: ConquestState, tech: string) => state.world!.research.done.includes(tech);

/** What technology and supplies add to the side the government or the player leads. */
function sideEdge(state: ConquestState, unit: Pick<FieldUnit, 'side' | 'type'>): number {
  if (unit.side === 'resistance') return Math.floor(state.player.supplies / 20);
  if (unit.side !== 'state') return 0;
  const guided = has(state, 'smart_artillery') && unit.type === 'artillery' ? 5 : 0;
  const drilled = has(state, 'professional_army') ? 3 : 0;
  const policed = has(state, 'community_police') && unit.type === 'police' ? 5 : 0;
  return guided + drilled + policed + (inForce(state, 'mobilization') ? 2 : 0);
}

const worn = (power: number, strength: number) => power * (0.5 + (0.5 * strength) / MAX_STRENGTH);

function attackPower(state: ConquestState, unit: FieldUnit, target: number): number {
  const edge = TERRAIN_EDGE[unit.type]?.[terrainAt(target)] ?? 0;
  return worn(UNIT_PROFILES[unit.type].attack, unit.strength) + edge + sideEdge(state, unit);
}

function defensePower(state: ConquestState, unit: FieldUnit): number {
  const edge = TERRAIN_EDGE[unit.type]?.[terrainAt(unit.cell)] ?? 0;
  return worn(UNIT_PROFILES[unit.type].defense, unit.strength) + Math.max(0, edge) + sideEdge(state, unit);
}

const garrisonPower = (troops: number) => GARRISON_POWER + Math.min(troops, 12) * POWER_PER_TROOP;

/** Strength lost by the side that takes a blow: a stronger blow hurts more, and luck moves it a fifth. */
function damageOf(power: number, against: number, luck: number): number {
  return Math.max(
    1,
    Math.round(EVEN_DAMAGE * Math.exp((power - against) / POWER_SCALE) * (0.8 + luck * 0.4)),
  );
}

export interface Odds {
  /** Average strength each side would lose. */
  dealt: number;
  taken: number;
}

/** What to expect of an attack, for the player to weigh it before giving the order. */
export function attackOdds(state: ConquestState, unit: FieldUnit, cell: number): Odds | null {
  const target = attackTarget(state, unit, cell);
  if (!target) return null;
  const power = attackPower(state, unit, cell);
  const defender = target.kind === 'unit' ? defensePower(state, target.unit) : garrisonPower(target.troops);
  const answers = UNIT_PROFILES[unit.type].range === 1;
  return {
    dealt: damageOf(power, defender, 0.5),
    taken: answers ? damageOf(defender, power, 0.5) : 0,
  };
}

export type AttackTarget =
  | { kind: 'unit'; unit: FieldUnit }
  | { kind: 'garrison'; province: string; troops: number }
  | { kind: 'foreign'; nation: string; troops: number };

function canHit(attacker: FieldUnit, cell: number, target: AttackTarget): boolean {
  const { domain, range } = UNIT_PROFILES[attacker.type];
  if (attacker.type === 'submarine') return target.kind === 'unit' && isSea(cell);
  if (target.kind === 'unit' && UNIT_PROFILES[target.unit.type].domain === 'air')
    return range > 1 || domain === 'land';
  return domain !== 'land' || range > 1 || !isSea(cell);
}

/** The enemy a unit would hit on a cell: the army standing there first, then the city behind it. */
export function attackTarget(state: ConquestState, unit: FieldUnit, cell: number): AttackTarget | null {
  const standing = unitAt(state.world!.units, cell);
  let target: AttackTarget | null = null;
  if (standing) {
    const isFair = areEnemies(unit.side, standing.side) && !isHidden(state, standing, unit.side);
    target = isFair ? { kind: 'unit', unit: standing } : null;
  } else if (isHostileCity(state, unit.side, cell)) {
    const nation = foreignCityAt(cell);
    const province = capitalAt(cell);
    if (nation) target = isAtWarWith(state, nation) ? { kind: 'foreign', nation, troops: 6 } : null;
    else target = { kind: 'garrison', province: province!, troops: state.provinces[province!]!.troops };
  }
  return target && canHit(unit, cell, target) ? target : null;
}

export const isAtWarWith = (state: ConquestState, nation: string): boolean =>
  state.world!.wars.some((war) => war.nation === nation);

export const isInRange = (unit: FieldUnit, cell: number): boolean =>
  cellDistance(unit.cell, cell) <= UNIT_PROFILES[unit.type].range;

/** Moves the balance of a war; the state's gains count for Argentina, the invader's against it. */
export function shiftWar(state: ConquestState, nation: string | undefined, delta: number): ConquestState {
  const wars = state.world!.wars.map((war, index) =>
    war.nation === nation || (nation === undefined && index === 0)
      ? { ...war, score: clamp(war.score + delta, -100, 100) }
      : war,
  );
  return updateWorld(state, { wars });
}

/** A unit falls: whoever leads one of the two sides hears about it. */
function tellFall(state: ConquestState, winner: FieldUnit['side'], fallen: FieldUnit): ConquestState {
  const { type, side, badge, nation } = fallen;
  const place = {
    province: nearestProvince(fallen.cell),
    unit: type,
    flag: side,
    ...(badge !== undefined && { badge }),
    ...(nation && { nation }),
  };
  if (leadsPlayerSide(state, winner)) return logWorld(state, 'clash_won', place);
  return leadsPlayerSide(state, fallen.side) ? logWorld(state, 'clash_lost', place) : state;
}

function scoreKill(before: ConquestState, winner: FieldUnit['side'], fallen: FieldUnit): ConquestState {
  const state = tellFall(before, winner, fallen);
  const invader = fallen.side === 'foreign' ? fallen.nation : undefined;
  if (fallen.side === 'foreign') return shiftWar(state, invader, WAR_SCORE.kill);
  return winner === 'foreign' ? shiftWar(state, undefined, -WAR_SCORE.kill) : state;
}

const HOLDERS: Record<FieldUnit['side'], UnitType> = {
  state: 'police',
  foreign: 'army',
  rebels: 'rebels',
  resistance: 'rebels',
};

/** The first city taken turns a wanted person into the leader of an open rebellion. */
function riseInArms(state: ConquestState): ConquestState {
  if (state.player.status !== 'active') return state;
  return {
    ...state,
    player: { ...state.player, status: 'resistance', office: 'civilian', candidacy: null },
    log: [...state.log, { turn: state.turn, kind: 'civil_war' }],
  };
}

/** The province changes hands with its capital. */
export function takeCity(state: ConquestState, province: string, side: FieldUnit['side']): ConquestState {
  const lost = state.provinces[province]!.force;
  const held = withProvince(state, province, (p) => ({
    force: side,
    unrest: clamp(p.unrest + (side === 'state' ? -12 : 8), 0, 100),
    ...muster(p, NEW_GARRISON, HOLDERS[side]),
  }));
  const news = side === 'state' || side === 'resistance' ? 'city_taken' : 'city_lost';
  let next = logWorld(held, news, { province });
  if (side === 'foreign') next = shiftWar(next, undefined, -WAR_SCORE.city);
  if (side === 'state' && lost === 'foreign') next = shiftWar(next, undefined, WAR_SCORE.city);
  return side === 'resistance' ? riseInArms(next) : next;
}

function hitGarrison(
  state: ConquestState,
  attacker: FieldUnit,
  province: string,
  damage: number,
  luck: number,
) {
  const { troops } = state.provinces[province]!;
  const lost = Math.floor(damage / DAMAGE_PER_TROOP + luck);
  const isShelling = UNIT_PROFILES[attacker.type].range > 1;
  return withProvince(state, province, (p) => ({
    ...keepStrongest(p, Math.max(0, troops - lost)),
    unrest: clamp(p.unrest + (isShelling ? SHELLING_UNREST : 0), 0, 100),
  }));
}

/** A swarm spreads over everyone standing round its target and spends itself doing so. */
function spreadSwarm(state: ConquestState, swarm: FieldUnit, cell: number): ConquestState {
  const around = new Set(adjacentCells(cell));
  const caught = state.world!.units.filter(
    (unit) =>
      around.has(unit.cell) && areEnemies(swarm.side, unit.side) && !isHidden(state, unit, swarm.side),
  );
  const struck = caught.reduce((next, unit) => hurtUnit(next, unit.id, 2), state);
  return hurtUnit(struck, swarm.id, SWARM_WEAR);
}

function strikeTarget(
  state: ConquestState,
  attacker: FieldUnit,
  target: AttackTarget,
  damage: number,
  luck: number,
): [ConquestState, boolean] {
  switch (target.kind) {
    case 'unit': {
      const struck = hurtUnit(state, target.unit.id, damage);
      const hasFallen = damage >= target.unit.strength;
      return [hasFallen ? scoreKill(struck, attacker.side, target.unit) : struck, hasFallen];
    }
    case 'garrison': {
      const struck = hitGarrison(state, attacker, target.province, damage, luck);
      return [struck, struck.provinces[target.province]!.troops === 0];
    }
    case 'foreign':
      return [shiftWar(state, target.nation, WAR_SCORE.hit + damage), false];
  }
}

/** The winner walks into the ground it cleared; into a city, it also takes it. */
function advance(state: ConquestState, unit: FieldUnit, cell: number): ConquestState {
  const { holds, domain } = UNIT_PROFILES[unit.type];
  const isWalkable = domain === 'sea' ? isSea(cell) : domain === 'land' && !isSea(cell);
  if (!isWalkable || unitAt(state.world!.units, cell)) return state;
  const province = capitalAt(cell);
  if (isHostileCity(state, unit.side, cell)) {
    if (!holds || !province || state.provinces[province]!.troops > 0) return state;
    return takeCity(changeUnit(state, unit.id, { cell, trail: [unit.cell, cell] }), province, unit.side);
  }
  return changeUnit(state, unit.id, { cell, trail: [unit.cell, cell] });
}

/** One attack: the target takes the blow and, face to face, answers it. */
export function attackCell(state: ConquestState, id: number, cell: number): ConquestState {
  const attacker = state.world!.units.find((unit) => unit.id === id)!;
  const target = attackTarget(state, attacker, cell);
  if (!target || !isInRange(attacker, cell)) return state;
  const [rng, rolled] = stepRng(state);
  const isMelee = UNIT_PROFILES[attacker.type].range === 1;
  const power = attackPower(state, attacker, cell);
  const against = target.kind === 'unit' ? defensePower(state, target.unit) : garrisonPower(target.troops);
  const damage = damageOf(power, against, rng());
  const answer = isMelee ? damageOf(against, power, rng()) : 0;

  const kind = attacker.type === 'swarm' ? 'swarm' : isMelee ? 'clash' : 'shot';
  let next = addScene(clearTarget(rolled, id), { kind, from: attacker.cell, at: cell });
  next = changeUnit(next, id, { hasFought: true, moves: 0 });
  const [struck, hasFallen] = strikeTarget(next, attacker, target, damage, rng());
  next = answer ? hurtUnit(struck, id, hasFallen ? Math.floor(answer / 2) : answer) : struck;
  if (attacker.type === 'swarm') next = spreadSwarm(next, attacker, cell);
  const survivor = next.world!.units.find((unit) => unit.id === id);
  if (!survivor) return target.kind === 'unit' ? scoreKill(next, target.unit.side, attacker) : next;
  return hasFallen && isMelee ? advance(next, survivor, cell) : next;
}

/** An army can always walk away: disbanding it sends its people home. */
export const disbandUnit = removeUnit;
