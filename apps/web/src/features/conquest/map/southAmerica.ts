import map from '../../../assets/south-america-map.json';
import type { Point, Ring } from './rings.js';

/**
 * Outlines, borders and rivers of the countries around Argentina in map units, built from Natural Earth by
 * scripts/build-south-america-map.mjs. Countries share their lines: a ring lists them, ~i for line i reversed.
 */
const toPoints = (flat: readonly number[]): Point[] =>
  Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2]!, flat[i * 2 + 1]!]);

const lines = map.arcs.map(toPoints);

const joined = (references: readonly number[]): Ring =>
  references.flatMap((reference) =>
    (reference < 0 ? [...lines[~reference]!].reverse() : lines[reference]!).slice(0, -1),
  );

export const SOUTH_AMERICA = {
  rings: Object.values(map.countries).flatMap((rings) => rings.map(joined)),
  borders: map.borders.map((line) => lines[line]!),
  rivers: map.rivers.map(({ major, points }) => ({ major, points: toPoints(points) })),
};
