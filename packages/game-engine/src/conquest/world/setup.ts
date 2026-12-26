import { WORLD_ACTION_POINTS } from '../constants.js';
import { holdsPresidency } from '../presidency.js';
import { stepRng } from '../support.js';
import type { ConquestState } from '../types.js';
import { PEACE_OF_MIND } from './atom/state.js';
import { startingFaiths } from './faith.js';
import { PLACES, capitalCell } from './grid.js';
import { heroMoves, startingCell } from './hero.js';
import { placeUnit, updateWorld } from './state.js';
import { UNIT_PROFILES } from './units.js';
import type { FieldUnitType } from './types.js';

const placeCell = (id: string): number => PLACES.find((place) => place.id === id)!.cell;

/** The armed forces on the map the day the game begins. */
const STANDING_FORCES: readonly [FieldUnitType, number][] = [
  ['armor', placeCell('campo_de_mayo')],
  ['infantry', placeCell('cordoba_base')],
  ['infantry', placeCell('comodoro_base')],
  ['artillery', placeCell('neuquen_base')],
  ['gendarmerie', placeCell('salta_base')],
  ['police', capitalCell('82')],
  ['warship', placeCell('puerto_belgrano')],
];

/** Countries whose history with Argentina starts written: a treaty bloc, and an old quarrel. */
const HISTORY = {
  br: { relation: 30, tension: 0, treaties: ['trade'] },
  uy: { relation: 35, tension: 0, treaties: ['trade'] },
  py: { relation: 28, tension: 0, treaties: ['trade'] },
  gb: { relation: -25, tension: 1, treaties: [] },
} as const;

/** Opens the living world over a new game. */
export function withWorld(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  const isPresident = holdsPresidency(state);
  const { home } = state.player;
  const cell = isPresident ? capitalCell(home) : startingCell(home, rng);
  const nations = Object.fromEntries(
    Object.entries(HISTORY).map(([id, ties]) => [id, { ...ties, treaties: [...ties.treaties] }]),
  );
  const world: ConquestState = {
    ...rolled,
    actionPoints: WORLD_ACTION_POINTS,
    world: {
      hero: { cell, moves: 0 },
      outlaw: false,
      arms: 0,
      chamber: null,
      units: [],
      nextUnit: 1,
      research: { done: [], current: null, progress: 0 },
      nations,
      wars: [],
      faiths: startingFaiths(),
      official: null,
      decrees: {},
      scars: [],
      cards: [],
      atom: PEACE_OF_MIND,
      vote: null,
      scenes: [],
      dealt: {},
    },
  };
  const manned = STANDING_FORCES.reduce(
    (next, [type, at]) => placeUnit(next, at, { type, side: 'state', moves: UNIT_PROFILES[type].moves }),
    world,
  );
  return updateWorld(manned, { hero: { cell, moves: heroMoves(manned) } });
}
