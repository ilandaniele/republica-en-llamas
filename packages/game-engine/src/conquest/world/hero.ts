import { CAPITAL } from '../constants.js';
import { holdsPresidency } from '../presidency.js';
import { stepRng } from '../support.js';
import type { ConquestOffice, ConquestState } from '../types.js';
import { isBorderClosed } from './abroad/state.js';
import { capitalCell, isAbroad, isSea, nationAt, provinceCells, terrainAt } from './grid.js';
import { pathTo, stepCost, travel } from './movement.js';
import type { Trip } from './movement.js';
import type { Domain } from './units.js';
import { updateWorld } from './state.js';
import { hasTech } from './tech.js';
import type { Hero } from './types.js';

/** On foot and by bus, then with a driver, then on the presidential plane. */
const TRAVEL: Record<ConquestOffice, number> = {
  civilian: 20,
  concejal: 22,
  intendente: 24,
  diputado: 32,
  senador: 34,
  gobernador: 34,
  presidente: 90,
};
const RAILWAY_BONUS = 6;
const COUNTRYSIDE_START = 0.4;

export const heroDomain = (state: ConquestState): Domain => (holdsPresidency(state) ? 'air' : 'land');

export function heroMoves(state: ConquestState): number {
  if (state.world?.jail) return 0;
  const byRail = heroDomain(state) === 'land' && hasTech(state, 'railways') ? RAILWAY_BONUS : 0;
  return TRAVEL[state.player.office] + byRail;
}

const groundReached = (isExpedition: boolean): ReadonlySet<number> => {
  const { cost } = travel({ domain: 'land', from: capitalCell(CAPITAL), isExpedition });
  return new Set([...cost.keys()].filter((id) => cost[id]! >= 0));
};
let mainland: ReadonlySet<number> | undefined;
let continent: ReadonlySet<number> | undefined;

/** Solid ground of the country a person can also leave: islands no road or ferry reaches are out. */
export function isHomeGround(cell: number): boolean {
  if (isSea(cell) || isAbroad(cell)) return false;
  return (mainland ??= groundReached(false)).has(cell);
}

/** Ground a traveller can stop on, at home or across a border. */
export const isLanding = (cell: number): boolean =>
  isAbroad(cell) ? (continent ??= groundReached(true)).has(cell) : isHomeGround(cell);

/** Whether the country of a place lets the player in. */
const isOpenTo = (state: ConquestState, cell: number): boolean => {
  const nation = nationAt(cell);
  return isLanding(cell) && (nation === null || !isBorderClosed(state, nation));
};

/** Where a life begins: in the province's capital, or out in its fields. */
export function startingCell(home: string, rng: () => number): number {
  if (rng() >= COUNTRYSIDE_START) return capitalCell(home);
  const fields = provinceCells(home).filter(
    (cell) => ['plain', 'woods'].includes(terrainAt(cell)) && isHomeGround(cell),
  );
  return fields[Math.floor(rng() * fields.length)] ?? capitalCell(home);
}

/** The way to a place; one between two points of the country never leaves it. */
export function heroTrip(state: ConquestState, goal: number): Trip & { isExpedition: boolean } {
  const from = state.world!.hero.cell;
  return { domain: heroDomain(state), from, goal, isExpedition: isAbroad(from) || isAbroad(goal) };
}

/** Cells the player can get to this turn and what each costs. */
export function heroReach(state: ConquestState): Map<number, number> {
  const { cell: from, moves: budget } = state.world!.hero;
  const trip = { domain: heroDomain(state), from, budget };
  const crossing = travel({ ...trip, isExpedition: true }).cost;
  const home = isAbroad(from) ? crossing : travel(trip).cost;
  const reach = new Map<number, number>();
  crossing.forEach((across, cell) => {
    const spent = isAbroad(cell) ? across : home[cell]!;
    if (spent > 0 && isOpenTo(state, cell)) reach.set(cell, spent);
  });
  return reach;
}

export function canHeroGo(state: ConquestState, to: number): boolean {
  if (to === state.world!.hero.cell || !isOpenTo(state, to)) return false;
  return travel(heroTrip(state, to)).cost[to]! > 0;
}

/** Travels towards a place, as far as this turn allows, and keeps heading there on the next ones. */
export function walkHero(state: ConquestState, to: number): ConquestState {
  const { hero } = state.world!;
  const trip = heroTrip(state, to);
  const path = pathTo(travel(trip), to);
  if (!path) return state;
  let spent = 0;
  let stop = 0;
  for (let step = 1; step < path.length; step++) {
    const cost = stepCost(trip.domain, path[step]!, trip.isExpedition) ?? hero.moves;
    if (spent + cost > hero.moves) break;
    spent += cost;
    if (trip.isExpedition ? isOpenTo(state, path[step]!) : isHomeGround(path[step]!)) stop = step;
  }
  const isThere = path[stop] === to;
  const moved: Hero = {
    cell: path[stop]!,
    moves: isThere || stop ? hero.moves - spent : hero.moves,
    ...(!isThere && { target: to }),
    ...(stop > 0 && { trail: path.slice(0, stop + 1) }),
  };
  return updateWorld(state, { hero: moved });
}

/** Leaves a journey half way: the player stays where they are. */
export function cancelJourney(state: ConquestState): ConquestState {
  const { target: _target, ...hero } = state.world!.hero;
  return updateWorld(state, { hero });
}

export const placeHero = (state: ConquestState, cell: number): ConquestState =>
  updateWorld(state, { hero: { cell, moves: 0 } });

/** A new day: rested, and on the way again if the journey was not over. */
export function resumeJourney(state: ConquestState): ConquestState {
  const { hero } = state.world!;
  const rested = updateWorld(state, { hero: { ...hero, moves: heroMoves(state) } });
  if (hero.target === undefined) return rested;
  return canHeroGo(rested, hero.target) ? walkHero(rested, hero.target) : cancelJourney(rested);
}

/** A fresh roll for one thing that happens to the player. */
export function roll(state: ConquestState): [number, ConquestState] {
  const [rng, next] = stepRng(state);
  return [rng(), next];
}
