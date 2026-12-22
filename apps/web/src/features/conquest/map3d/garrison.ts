import type { ForceUnits, UnitType } from '@republica/game-engine';
import type { MapModelName } from './models.js';

/** One model standing for some troops, placed around the garrison's flag. */
export interface TroopFigure {
  model: MapModelName;
  at: readonly [number, number, number];
  turn: number;
  scale: number;
}

type Spot = readonly [x: number, z: number, turn: number];

interface Squad {
  model: MapModelName;
  scale: number;
  spots: readonly Spot[];
  /** Troops of the type each figure stands for; there is always at least one figure. */
  each: number;
}

const TANK_TROOPS = 3;
const TANK: TroopFigure = { model: 'tank', at: [-0.11, 0, -0.03], turn: 0.35, scale: 1.1 };

const SQUADS: Record<UnitType, Squad> = {
  army: {
    model: 'soldier',
    scale: 0.8,
    each: 2,
    spots: [
      [-0.05, 0.08, 0.1],
      [-0.11, 0.1, 0.3],
      [-0.17, 0.08, 0.5],
    ],
  },
  gendarmerie: {
    model: 'gendarme',
    scale: 1.15,
    each: 3,
    spots: [
      [0.1, -0.04, -0.3],
      [0.2, -0.02, -0.5],
    ],
  },
  police: {
    model: 'police_car',
    scale: 1.15,
    each: 3,
    spots: [
      [0.04, 0.12, -0.6],
      [0.14, 0.12, -0.9],
    ],
  },
  rebels: {
    model: 'rebel',
    scale: 0.9,
    each: 2,
    spots: [
      [0, 0.07, 0],
      [-0.07, 0.03, 0.4],
      [0.07, 0.03, -0.4],
      [-0.05, -0.06, 0.2],
      [0.05, -0.06, -0.2],
    ],
  },
};

function squad(unit: UnitType, count: number): TroopFigure[] {
  const { model, scale, spots, each } = SQUADS[unit];
  return spots
    .slice(0, Math.ceil(count / each))
    .map(([x, z, turn]) => ({ model, at: [x, 0, z] as const, turn, scale }));
}

/** The models that show a garrison: a tank leads a big army, and each type looks like itself. */
export function troopFigures(units: ForceUnits): TroopFigure[] {
  return [
    ...(units.army >= TANK_TROOPS ? [TANK] : []),
    ...squad('army', units.army),
    ...squad('gendarmerie', units.gendarmerie),
    ...squad('police', units.police),
    ...squad('rebels', units.rebels),
  ];
}

/** What marches along the route of an attack, from the front to the back. */
export const COLUMNS: Record<UnitType, readonly MapModelName[]> = {
  army: ['tank', 'soldier', 'soldier', 'soldier'],
  gendarmerie: ['apc', 'gendarme', 'gendarme'],
  police: ['police_car', 'police_car', 'police_car'],
  rebels: ['rebel', 'rebel', 'rebel', 'rebel'],
};
