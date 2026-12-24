import {
  CONQUEST_PROVINCE_IDS,
  UNIT_PROFILES,
  attackOdds,
  attackTarget,
  capitalCell,
  cellDistance,
  heroRoute,
  unitRoute,
  worldActionError,
} from '@republica/game-engine';
import type { ConquestState, FieldUnit, WorldAction, WorldError } from '@republica/game-engine';
import type { MapGoal, MapPiece } from '../../../../components/country-map/world/mapWorld.js';
import type { Translate } from '../../labels.js';

/** Sends whoever is picked, a unit or the player themselves, to a cell. */
export const moveOrder = (unit: FieldUnit | undefined, to: number): WorldAction =>
  unit ? { type: 'march_unit', unit: unit.id, to } : { type: 'walk', to };

export interface WorldGoal extends MapGoal {
  /** Why nobody can be sent there. */
  error: WorldError | null;
}

/** What sending the picked piece to a cell would mean: the way, the days and the odds. */
export function goalOf(
  t: Translate,
  game: ConquestState,
  unit: FieldUnit | undefined,
  cell: number,
): WorldGoal {
  const error = worldActionError(game, moveOrder(unit, cell));
  const route = unit ? unitRoute(game, unit, cell) : heroRoute(game, cell);
  const isAttack = !!unit && attackTarget(game, unit, cell) !== null;
  const odds = isAttack ? attackOdds(game, unit, cell) : null;
  const time = route ? t('conquest.world.ui.turns', { count: route.turns }) : '';
  const label = odds ? t('conquest.world.ui.odds', { dealt: odds.dealt, taken: odds.taken }) : time;
  return { cell, route: error ? null : route, isAttack, label: error ? '' : label, error };
}

/** Enemies in the open and cities a unit could strike before the turn is over. */
export function preyOf(game: ConquestState, unit: FieldUnit, pieces: readonly MapPiece[]): number[] {
  if (unit.hasFought) return [];
  const span = unit.moves + UNIT_PROFILES[unit.type].range;
  const spots = new Set([
    ...pieces.filter(({ id }) => id !== 'hero').map(({ cell }) => cell),
    ...CONQUEST_PROVINCE_IDS.map((id) => capitalCell(id)),
  ]);
  return [...spots].filter(
    (cell) =>
      cellDistance(unit.cell, cell) <= span &&
      attackTarget(game, unit, cell) !== null &&
      unitRoute(game, unit, cell)?.turns === 1,
  );
}
