import { WORLD_ACTION_POINTS, WORLD_ELECTION_EVERY } from '../constants.js';
import { holdsPresidency } from '../presidency.js';
import { characterOf } from '../characters.js';
import { existsBy } from '../scenarios.js';
import { stepRng } from '../support.js';
import type { ConquestState } from '../types.js';
import { PEACE_OF_MIND } from './atom/state.js';
import { guardCapital, nearestZone } from './group.js';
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

/** Before it the neighbours were friends without a common market. */
const TRADE_BLOC_YEAR = 1991;

const GROUP_NAMES = { cartel: 'El Quebracho', guerrilla: 'Frente Amanecer' } as const;
const FIRST_BANDS = 2;
const FIRST_ARMS = 3;

/** Whoever already leads an organisation starts outside the law, with their people around them. */
function withGroup(state: ConquestState): ConquestState {
  const kind = characterOf(state.character)?.leads;
  if (!kind) return state;
  const { cell } = state.world!.hero;
  const group = { kind, name: GROUP_NAMES[kind], zones: [nearestZone(cell)] };
  return Array.from({ length: FIRST_BANDS }).reduce<ConquestState>(
    (next) =>
      placeUnit(next, cell, { type: 'rebels', side: 'resistance', moves: UNIT_PROFILES.rebels.moves }),
    guardCapital(updateWorld(state, { outlaw: true, arms: FIRST_ARMS, group })),
  );
}

/** Opens the living world over a new game. */
export function withWorld(state: ConquestState): ConquestState {
  const [rng, rolled] = stepRng(state);
  const isPresident = holdsPresidency(state);
  const { home } = state.player;
  const cell = isPresident ? capitalCell(home) : startingCell(home, rng);
  const nations = Object.fromEntries(
    Object.entries(HISTORY).map(([id, ties]) => [
      id,
      { ...ties, treaties: existsBy(state, TRADE_BLOC_YEAR) ? [...ties.treaties] : [] },
    ]),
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
  return withGroup(updateWorld(manned, { hero: { cell, moves: heroMoves(manned) } }));
}

/** A story saved on the board of 40 turns goes on in the living world, with everything the player had. */
export function joinWorld(state: ConquestState): ConquestState {
  if (state.world || state.isOver || state.household) return state;
  const { turnLimit: _turnLimit, ...endless } = state;
  const joined = withWorld({ ...endless, electionEvery: WORLD_ELECTION_EVERY });
  return updateWorld(joined, { outlaw: state.player.status === 'resistance' });
}
