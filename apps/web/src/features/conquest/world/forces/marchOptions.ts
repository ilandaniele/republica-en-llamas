import {
  CITIES,
  CONQUEST_PROVINCE_IDS,
  PLACES,
  UNIT_PROFILES,
  adjacentCells,
  attackTarget,
  capitalCell,
  cellDistance,
  isSea,
  unitRoute,
} from '@republica/game-engine';
import type { ConquestState, FieldUnit } from '@republica/game-engine';

export interface UnitDestination {
  /** Where the unit would head for. */
  cell: number;
  /** The place on land that gives it its name: ships stop off it. */
  at: number;
  turns: number;
}

const MAX_TARGETS = 5;
const MAX_STOPS = 8;
const STOPS = [...CITIES, ...PLACES].map(({ cell }) => cell);
const ANCHORAGES = STOPS.flatMap((at) => {
  const cell = adjacentCells(at).find(isSea);
  return cell === undefined ? [] : [{ cell, at }];
});
const GROUNDS = STOPS.map((cell) => ({ cell, at: cell }));

/** The closest of some places the unit has a way to. */
function closest(
  game: ConquestState,
  unit: FieldUnit,
  spots: readonly { cell: number; at: number }[],
  max: number,
): UnitDestination[] {
  const found: UnitDestination[] = [];
  const byDistance = [...spots].sort(
    (a, b) => cellDistance(unit.cell, a.cell) - cellDistance(unit.cell, b.cell),
  );
  for (const spot of byDistance) {
    if (found.length === max) break;
    if (found.some(({ cell }) => cell === spot.cell)) continue;
    const route = unitRoute(game, unit, spot.cell);
    if (route) found.push({ ...spot, turns: route.turns });
  }
  return found;
}

/** What a unit could attack and where it could go, the nearest first. */
export function marchOptions(game: ConquestState, unit: FieldUnit, enemies: readonly FieldUnit[]) {
  const isEnemy = (cell: number) => attackTarget(game, unit, cell) !== null;
  const prey = [
    ...new Set([...enemies.map(({ cell }) => cell), ...CONQUEST_PROVINCE_IDS.map((id) => capitalCell(id))]),
  ].filter(isEnemy);
  const stops = UNIT_PROFILES[unit.type].domain === 'sea' ? ANCHORAGES : GROUNDS;
  return {
    targets: closest(
      game,
      unit,
      prey.map((cell) => ({ cell, at: cell })),
      MAX_TARGETS,
    ),
    stops: closest(
      game,
      unit,
      stops.filter(({ cell }) => !isEnemy(cell)),
      MAX_STOPS,
    ),
  };
}
