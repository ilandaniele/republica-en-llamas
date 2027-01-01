import { clamp } from '../../../utils.js';
import { shiftNation } from '../../economy.js';
import { keepStrongest } from '../../forces.js';
import { syncPresidency } from '../../presidency.js';
import { stepRng, withProvince } from '../../support.js';
import type { ConquestState } from '../../types.js';
import { inForce } from '../decrees.js';
import { capitalAt, cellDistance, foreignCityCell, nearestCell, nearestProvince } from '../grid.js';
import { isHomeGround, placeHero } from '../hero.js';
import { hasTech } from '../tech.js';
import { addScene, logWorld, updateWorld } from '../state.js';
import type { WorldNews } from '../types.js';
import { atomOf, isRuin, shakeMarkets, shiftAtom, standingCities, updateAtom, winterOf } from './state.js';

const SOOT_PER_BOMB = 4;
const MAX_FALLOUT = 100;
const DOWNWIND = 30;
/** Everything within reach of the fireball is gone; a bit further, people are burnt. */
const FIREBALL = 1;
const BURNS = 3;
const SAFE_DISTANCE = 5;
/** Thousands of people for each point of electoral weight. */
const PEOPLE_PER_WEIGHT = 22;

/** What a bomb takes from the province where it falls. */
const DAMAGE = {
  capital: { people: 0.55, troops: 0.8 },
  town: { people: 0.15, troops: 0.3 },
} as const;

type Death = Extract<WorldNews, 'vaporized' | 'irradiated' | 'starved'>;

/** The end of the player's story, whatever was on the table. */
export function perish(state: ConquestState, news: Death): ConquestState {
  const told = logWorld(state, news, { province: nearestProvince(state.world!.hero.cell) });
  const gone = {
    ...told,
    player: { ...told.player, status: 'dead' as const },
    pendingEvent: null,
    isOver: true,
  };
  return syncPresidency(updateWorld(gone, { cards: [] }));
}

/** Chance of coming out alive for whoever was below ground when it fell. */
export function survivalBelow(state: ConquestState): number {
  const { refuge } = atomOf(state);
  const isOwn = refuge !== null && cellDistance(refuge, state.world!.hero.cell) <= FIREBALL;
  return clamp((isOwn ? 0.8 : 0.45) + (hasTech(state, 'civil_defense') ? 0.15 : 0), 0, 0.95);
}

export const safeCell = (from: number): number =>
  nearestCell(from, (cell) => isHomeGround(cell) && cellDistance(cell, from) >= SAFE_DISTANCE)!;

export const fleeFrom = (state: ConquestState, cell: number): ConquestState =>
  placeHero(state, safeCell(cell));

function burnHero(state: ConquestState, cell: number): ConquestState {
  const distance = cellDistance(state.world!.hero.cell, cell);
  if (distance > BURNS) return state;
  const [rng, rolled] = stepRng(state);
  if (distance > FIREBALL) return shiftAtom(rolled, { dose: 40 });
  const lives = atomOf(state).isBelow && rng() < survivalBelow(state);
  return lives ? shiftAtom(rolled, { dose: 30 }) : perish(rolled, 'vaporized');
}

export function pollute(state: ConquestState, province: string, amount: number): ConquestState {
  const { fallout } = atomOf(state);
  const total = clamp(Math.round((fallout[province] ?? 0) + amount), 0, MAX_FALLOUT);
  return updateAtom(state, { fallout: { ...fallout, [province]: total } });
}

/** One more bomb in the count of the world. */
export function detonate(state: ConquestState, count: number, thousands: number): ConquestState {
  const { bombs, soot, dead } = atomOf(state);
  const darker = Math.min(100, soot + count * SOOT_PER_BOMB);
  const hit = updateAtom(shiftAtom(state, { alarm: 25 }), {
    bombs: bombs + count,
    soot: darker,
    dead: dead + Math.round(thousands),
  });
  const isFirstDark = !winterOf({ soot }) && winterOf({ soot: darker });
  return isFirstDark ? logWorld(hit, 'winter_began') : hit;
}

/** Takes the people and the barracks of a province; returns also how many thousands died. */
function emptyProvince(state: ConquestState, cell: number): [ConquestState, number] {
  const province = nearestProvince(cell);
  const { people, troops } = DAMAGE[capitalAt(cell) ? 'capital' : 'town'];
  const { weight } = state.provinces[province]!;
  const shelter = (inForce(state, 'evacuation') ? 0.35 : 1) * (hasTech(state, 'civil_defense') ? 0.6 : 1);
  const lost = weight * people;
  const emptied = withProvince(state, province, (p) => ({
    weight: Math.max(1, Math.round((weight - lost) * 10) / 10),
    unrest: 100,
    ...keepStrongest(p, Math.max(1, Math.round(p.troops * (1 - troops)))),
  }));
  return [emptied, lost * PEOPLE_PER_WEIGHT * shelter];
}

const RUINED = {
  dollar: 12,
  markets: -30,
  inflation: 9,
  unemployment: 3,
  reserves: -5,
  unrest: 12,
} as const;

/** An Argentine city stops existing. */
export function eraseCity(state: ConquestState, cell: number, nation: string): ConquestState {
  const province = nearestProvince(cell);
  const [emptied, thousands] = emptyProvince(state, cell);
  const hit = detonate(emptied, 1, thousands);
  const { ruins } = atomOf(hit);
  const razed = updateWorld(updateAtom(hit, { ruins: isRuin(hit, cell) ? ruins : [...ruins, cell] }), {
    units: hit.world!.units.filter((unit) => cellDistance(unit.cell, cell) > FIREBALL),
    scars: hit.world!.scars.filter((scar) => scar.cell !== cell),
  });
  const smoky = razed.provinces[province]!.adjacent.reduce(
    (next, id) => pollute(next, id, DOWNWIND),
    pollute(razed, province, MAX_FALLOUT),
  );
  const lit = addScene(shiftNation(smoky, RUINED), { kind: 'nuke', from: cell, at: cell });
  return burnHero(logWorld(lit, 'city_erased', { province, nation }), cell);
}

const CAPITAL_DEAD = { least: 400, spread: 1600 };

/** A country loses its capital; the wind brings the ash of the closest ones. */
export function strikeNation(state: ConquestState, nation: string): ConquestState {
  const [rng, rolled] = stepRng(state);
  const { lost, standoff } = atomOf(rolled);
  const hit = detonate(rolled, 1, CAPITAL_DEAD.least + rng() * CAPITAL_DEAD.spread);
  const isQuarrelOver = standoff && [standoff.nation, standoff.rival].includes(nation);
  const marked = updateAtom(hit, {
    lost: lost.includes(nation) ? lost : [...lost, nation],
    ...(isQuarrelOver && { standoff: null }),
  });
  const border = foreignCityCell(nation);
  const windy =
    border === undefined
      ? marked
      : addScene(pollute(marked, nearestProvince(border), 45), { kind: 'nuke', from: border, at: border });
  const wars = windy.world!.wars.map((war) =>
    war.nation === nation ? { ...war, score: Math.min(100, war.score + 80) } : war,
  );
  return logWorld(shakeMarkets(updateWorld(windy, { wars })), 'capital_lost', { nation });
}

const TOWN_WEIGHT = 4;

/** The bigger the city, the likelier it is the target. */
export function chooseCity(state: ConquestState, luck: number): number | null {
  const targets = standingCities(state).map(({ cell, province }) => ({
    cell,
    weight: capitalAt(cell) ? state.provinces[province]!.weight : TOWN_WEIGHT,
  }));
  let left = luck * targets.reduce((sum, { weight }) => sum + weight, 0);
  return (targets.find(({ weight }) => (left -= weight) <= 0) ?? targets[0])?.cell ?? null;
}

/** A missile takes off towards Argentina: there is one turn left to do something. */
export function launchAt(state: ConquestState, nation: string): ConquestState {
  const [rng, rolled] = stepRng(state);
  const cell = chooseCity(rolled, rng());
  if (cell === null || atomOf(rolled).incoming) return rolled;
  return logWorld(updateAtom(rolled, { incoming: { nation, cell } }), 'missile_launched', {
    nation,
    province: nearestProvince(cell),
  });
}

export function stopMissile(state: ConquestState): ConquestState {
  const { incoming } = atomOf(state);
  if (!incoming) return state;
  return logWorld(updateAtom(state, { incoming: null }), 'missile_stopped', {
    province: nearestProvince(incoming.cell),
  });
}

/** Whatever was in the air comes down; nobody stays below ground another turn. */
export function landMissile(state: ConquestState): ConquestState {
  const { incoming, isBelow } = atomOf(state);
  if (!incoming) return isBelow ? updateAtom(state, { isBelow: false }) : state;
  const landed = eraseCity(updateAtom(state, { incoming: null }), incoming.cell, incoming.nation);
  return landed.isOver ? landed : updateAtom(landed, { isBelow: false });
}

export const isInDanger = (state: ConquestState): boolean => {
  const { incoming } = atomOf(state);
  return !!incoming && cellDistance(state.world!.hero.cell, incoming.cell) <= BURNS;
};
