import { CONQUEST_PROVINCE_IDS } from '../constants.js';
import {
  CITY_DATA,
  FOREIGN_CITY_DATA,
  GRID_CELL,
  GRID_COLS,
  GRID_ORIGIN,
  GRID_ROWS,
  PLACE_DATA,
  PROVINCE_ROWS,
  ROAD_CELLS,
  TERRAIN_ROWS,
} from './gridData.js';

export type Terrain = 'sea' | 'plain' | 'woods' | 'hills' | 'mountains' | 'peak';
export type PlaceKind =
  'base' | 'naval' | 'oil' | 'university' | 'port' | 'shrine' | 'border' | 'farm' | 'mine';

export interface City {
  id: string;
  name: string;
  province: string;
  cell: number;
}

export interface Place {
  id: string;
  kind: PlaceKind;
  province: string;
  cell: number;
}

export const CELL_COUNT = GRID_COLS * GRID_ROWS;

const TERRAIN_MARKS: Record<string, Terrain> = {
  '~': 'sea',
  '.': 'plain',
  t: 'woods',
  h: 'hills',
  m: 'mountains',
  '^': 'peak',
};
const FIRST_PROVINCE_MARK = 'a'.charCodeAt(0);

const TERRAIN: readonly Terrain[] = [...TERRAIN_ROWS.join('')].map((mark) => TERRAIN_MARKS[mark]!);
const OWNER: readonly (string | null)[] = [...PROVINCE_ROWS.join('')].map(
  (mark) => CONQUEST_PROVINCE_IDS[mark.charCodeAt(0) - FIRST_PROVINCE_MARK] ?? null,
);
const ROADS = new Set(ROAD_CELLS);

export const CITIES: readonly City[] = CITY_DATA;
export const PLACES: readonly Place[] = PLACE_DATA;
const CITY_BY_CELL = new Map(CITIES.map((city) => [city.cell, city]));
const PLACE_BY_CELL = new Map(PLACES.map((place) => [place.cell, place]));
const CAPITAL_CELLS = new Map(
  CITIES.filter(({ id, province }) => id === province).map((c) => [c.id, c.cell]),
);
const FOREIGN_BY_CELL = new Map<number, string>(FOREIGN_CITY_DATA.map(({ cell, nation }) => [cell, nation]));
const FOREIGN_CELLS = new Map<string, number>(FOREIGN_CITY_DATA.map(({ cell, nation }) => [nation, cell]));

export const isCell = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < CELL_COUNT;

export const terrainAt = (cell: number): Terrain => TERRAIN[cell]!;
/** The Argentine province of a cell, or null at sea and abroad. */
export const provinceOf = (cell: number): string | null => OWNER[cell] ?? null;
export const isRoad = (cell: number): boolean => ROADS.has(cell);
export const isSea = (cell: number): boolean => TERRAIN[cell] === 'sea';
export const isAbroad = (cell: number): boolean => !isSea(cell) && OWNER[cell] === null;
export const cityAt = (cell: number): City | undefined => CITY_BY_CELL.get(cell);
export const placeAt = (cell: number): Place | undefined => PLACE_BY_CELL.get(cell);
/** The province whose capital stands on a cell: the town that has to fall for it to change hands. */
export const capitalAt = (cell: number): string | null => {
  const city = CITY_BY_CELL.get(cell);
  return city && city.id === city.province ? city.id : null;
};
export const capitalCell = (province: string): number => CAPITAL_CELLS.get(province)!;
/** The city of each neighbouring country that can be reached. */
export const FOREIGN_CITIES: readonly { nation: string; name: string; cell: number }[] = FOREIGN_CITY_DATA;
export const foreignCityAt = (cell: number): string | undefined => FOREIGN_BY_CELL.get(cell);
export const foreignCityCell = (nation: string): number | undefined => FOREIGN_CELLS.get(nation);
export const BORDERING_NATIONS: readonly string[] = [...FOREIGN_CELLS.keys()];

/** The middle of a cell on the map the web draws. */
export function cellPoint(cell: number): [number, number] {
  return [
    GRID_ORIGIN.x + ((cell % GRID_COLS) + 0.5) * GRID_CELL,
    GRID_ORIGIN.y + (Math.floor(cell / GRID_COLS) + 0.5) * GRID_CELL,
  ];
}

/** The neighbouring country of a cell, the one whose city is closest; null at sea and at home. */
export function nationAt(cell: number): string | null {
  if (!isAbroad(cell)) return null;
  const [x, y] = cellPoint(cell);
  const distance = (nation: string) => {
    const [cityX, cityY] = cellPoint(foreignCityCell(nation)!);
    return Math.hypot(cityX - x, cityY - y);
  };
  return BORDERING_NATIONS.reduce((best, nation) => (distance(nation) < distance(best) ? nation : best));
}

/** The cell under a map point, or null off the grid. */
export function cellAtPoint(x: number, y: number): number | null {
  const col = Math.floor((x - GRID_ORIGIN.x) / GRID_CELL);
  const row = Math.floor((y - GRID_ORIGIN.y) / GRID_CELL);
  return col >= 0 && row >= 0 && col < GRID_COLS && row < GRID_ROWS ? row * GRID_COLS + col : null;
}

function neighbourCells(cell: number): number[] {
  const col = cell % GRID_COLS;
  const row = Math.floor(cell / GRID_COLS);
  const found: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const inside = col + dc >= 0 && col + dc < GRID_COLS && row + dr >= 0 && row + dr < GRID_ROWS;
      if (inside && (dr || dc)) found.push((row + dr) * GRID_COLS + col + dc);
    }
  }
  return found;
}

const NEIGHBOURS: readonly (readonly number[])[] = Array.from({ length: CELL_COUNT }, (_, cell) =>
  neighbourCells(cell),
);

export const adjacentCells = (cell: number): readonly number[] => NEIGHBOURS[cell]!;

/** Cells between two points, a diagonal step counting as one. */
export function cellDistance(a: number, b: number): number {
  const across = Math.abs((a % GRID_COLS) - (b % GRID_COLS));
  const down = Math.abs(Math.floor(a / GRID_COLS) - Math.floor(b / GRID_COLS));
  return Math.max(across, down);
}

/** The cell closest to a point that passes a test; ties go to the first. */
export function nearestCell(from: number, accepts: (cell: number) => boolean): number | null {
  let best: number | null = null;
  for (let cell = 0; cell < CELL_COUNT; cell++) {
    if (!accepts(cell)) continue;
    if (best === null || cellDistance(from, cell) < cellDistance(from, best)) best = cell;
  }
  return best;
}

export const provinceCells = (province: string): number[] =>
  OWNER.flatMap((owner, cell) => (owner === province ? [cell] : []));

/** The province a person at a cell is in, the closest one when at sea or abroad. */
export function nearestProvince(cell: number): string {
  return OWNER[cell] ?? OWNER[nearestCell(cell, (candidate) => OWNER[candidate] !== null)!]!;
}
