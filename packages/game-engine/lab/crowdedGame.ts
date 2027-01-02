import { createConquestGame } from '../src/conquest/index.js';
import type { ConquestState } from '../src/conquest/index.js';
import { CELL_COUNT, adjacentCells, provinceOf, terrainAt } from '../src/conquest/world/grid.js';
import { answerCards } from '../src/conquest/world/simulation.js';
import { updateWorld } from '../src/conquest/world/state.js';
import { MAX_STRENGTH, UNIT_PROFILES } from '../src/conquest/world/units.js';
import type { FieldUnit, FieldUnitType } from '../src/conquest/world/types.js';
import { createRng } from '../src/utils.js';
import type { ConquestForce } from '../src/conquest/types.js';

const TYPES: readonly FieldUnitType[] = ['infantry', 'armor', 'artillery', 'police', 'gendarmerie'];
const HOME_CELLS = Array.from({ length: CELL_COUNT }, (_, cell) => cell).filter(
  (cell) => provinceOf(cell) !== null && terrainAt(cell) === 'plain',
);

const armed = (id: number, type: FieldUnitType, side: ConquestForce, cell: number): FieldUnit => ({
  id,
  type,
  side,
  cell,
  strength: MAX_STRENGTH,
  moves: UNIT_PROFILES[type].moves,
  hasFought: false,
  badge: id,
});

/** A president past the first cards, so that nothing stands between the player and the map. */
const freshPresident = (seed: number): ConquestState =>
  answerCards(
    createConquestGame(seed, { playerName: 'Lab', home: '02', world: true, character: 'massa' }),
    createRng(seed),
    () => {},
  );

const withUnits = (state: ConquestState, units: FieldUnit[]): ConquestState =>
  updateWorld(state, { units, nextUnit: units.length + 1, cards: [] });

/** A president's country with as many armies as asked, past any limit of the rules: a third of them rebels. */
export function crowdedGame(count: number, seed = 5): ConquestState {
  const step = Math.max(1, Math.floor(HOME_CELLS.length / count));
  const units = Array.from({ length: Math.min(count, HOME_CELLS.length) }, (_, index) =>
    armed(
      index + 1,
      TYPES[index % TYPES.length]!,
      index % 3 === 2 ? 'rebels' : 'state',
      HOME_CELLS[index * step]!,
    ),
  );
  return withUnits(freshPresident(seed), units);
}

const FIELD = HOME_CELLS.find((cell) => adjacentCells(cell).every((next) => terrainAt(next) === 'plain'))!;

/** Two armies alone, face to face on flat ground. */
export function duel(type: FieldUnitType, rival: FieldUnitType, seed: number): ConquestState {
  return withUnits(freshPresident(seed + 1), [
    armed(1, type, 'state', FIELD),
    armed(2, rival, 'rebels', adjacentCells(FIELD)[0]!),
  ]);
}
