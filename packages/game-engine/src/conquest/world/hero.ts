import { CAPITAL } from '../constants.js';
import { holdsPresidency } from '../presidency.js';
import { stepRng } from '../support.js';
import type { ConquestOffice, ConquestState } from '../types.js';
import { capitalCell, isAbroad, isSea, provinceCells, terrainAt } from './grid.js';
import { pathTo, stepCost, travel } from './movement.js';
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

let mainland: ReadonlySet<number> | undefined;

/** Solid ground of the country a person can also leave: islands no road or ferry reaches are out. */
export function isLanding(cell: number): boolean {
  if (isSea(cell) || isAbroad(cell)) return false;
  if (!mainland) {
    const { cost } = travel({ domain: 'land', from: capitalCell(CAPITAL) });
    mainland = new Set([...cost.keys()].filter((id) => cost[id]! >= 0));
  }
  return mainland.has(cell);
}

/** Where a life begins: in the province's capital, or out in its fields. */
export function startingCell(home: string, rng: () => number): number {
  if (rng() >= COUNTRYSIDE_START) return capitalCell(home);
  const fields = provinceCells(home).filter(
    (cell) => ['plain', 'woods'].includes(terrainAt(cell)) && isLanding(cell),
  );
  return fields[Math.floor(rng() * fields.length)] ?? capitalCell(home);
}

const heroTrip = (state: ConquestState) => ({ domain: heroDomain(state), from: state.world!.hero.cell });

/** Cells the player can get to this turn and what each costs. */
export function heroReach(state: ConquestState): Map<number, number> {
  const { cost } = travel({ ...heroTrip(state), budget: state.world!.hero.moves });
  const reach = new Map<number, number>();
  cost.forEach((spent, cell) => {
    if (spent > 0 && isLanding(cell)) reach.set(cell, spent);
  });
  return reach;
}

export function canHeroGo(state: ConquestState, to: number): boolean {
  if (!isLanding(to) || to === state.world!.hero.cell) return false;
  return travel({ ...heroTrip(state), goal: to }).cost[to]! > 0;
}

/** Travels towards a place, as far as this turn allows, and keeps heading there on the next ones. */
export function walkHero(state: ConquestState, to: number): ConquestState {
  const { hero } = state.world!;
  const { domain } = heroTrip(state);
  const path = pathTo(travel({ ...heroTrip(state), goal: to }), to);
  if (!path) return state;
  let spent = 0;
  let stop = 0;
  for (let step = 1; step < path.length; step++) {
    const cost = stepCost(domain, path[step]!) ?? hero.moves;
    if (spent + cost > hero.moves) break;
    spent += cost;
    if (isLanding(path[step]!)) stop = step;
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
  return hero.target === undefined ? rested : walkHero(rested, hero.target);
}

/** A fresh roll for one thing that happens to the player. */
export function roll(state: ConquestState): [number, ConquestState] {
  const [rng, next] = stepRng(state);
  return [rng(), next];
}
