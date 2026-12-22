import { ARGENTINE_CITIES } from '../map3d/cityData.js';
import { CAPITAL_CITIES, CAPITAL_NAMES, cityPoint } from './capitals.js';
import { project } from './geography.js';
import type { Point } from './rings.js';

export interface CityLabel {
  name: string;
  at: Point;
  capital: boolean;
}

/** Label height in map units at the home view; it keeps that size on screen at any zoom. */
export const CITY_LABEL_SIZE = 11;
const LETTER_WIDTH = 0.62;
const LINE_HEIGHT = 1.5;
/** Clear space around a name, in label heights. */
const GAP = 0.4;

/** Most important first: provincial capitals, then the other cities by size. */
const CITIES: readonly CityLabel[] = [
  ...Object.keys(CAPITAL_CITIES)
    .filter((id) => CAPITAL_NAMES[id])
    .map((id) => ({ name: CAPITAL_NAMES[id]!, at: cityPoint(id), capital: true })),
  ...[...ARGENTINE_CITIES]
    .sort((a, b) => b.size - a.size)
    .map(({ name, at }) => ({ name, at: project(...at), capital: false })),
];

function overlaps(a: CityLabel, b: CityLabel, size: number): boolean {
  const reach = ((a.name.length + b.name.length) / 2) * LETTER_WIDTH + GAP;
  return (
    Math.abs(a.at[0] - b.at[0]) < reach * size && Math.abs(a.at[1] - b.at[1]) < (LINE_HEIGHT + GAP) * size
  );
}

/** Cities whose names fit without touching a more important one, at zoom factor k (1 is the home view). */
export function visibleCities(k: number): CityLabel[] {
  const size = CITY_LABEL_SIZE * k;
  const shown: CityLabel[] = [];
  for (const city of CITIES) {
    if (!shown.some((other) => overlaps(city, other, size))) shown.push(city);
  }
  return shown;
}
