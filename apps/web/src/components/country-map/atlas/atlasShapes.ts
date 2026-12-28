import map from '../../../assets/world-map.json';
import { project } from '../map/geography.js';
import { ringPath } from '../map/rings.js';
import type { Point, Ring } from '../map/rings.js';
import type { AtlasCountry } from './atlas.js';

/** Built by scripts/build-world-map.mjs on a plate carrée grid: here it moves to the map of Argentina. */
const toMap = (x: number, y: number): Point =>
  project((x / map.width) * 360 - 180, 90 - (y / map.height) * 180);

/** The countries that build-south-america-map.mjs draws in more detail. */
const SCENERY = new Set('ar bo br cl co cr ec gy pa pe py sr tt uy ve'.split(' '));

function parse(path: string): Ring[] {
  return path
    .split('z')
    .filter(Boolean)
    .map((outline) => {
      const numbers = outline.match(/-?[\d.]+/g)!.map(Number);
      let [x, y] = [0, 0];
      return Array.from({ length: numbers.length / 2 }, (_, i) => {
        x += numbers[i * 2]!;
        y += numbers[i * 2 + 1]!;
        return toMap(x, y);
      });
    });
}

function boxOf(rings: readonly Ring[]): AtlasCountry['box'] {
  const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of rings.flat()) {
    box[0] = Math.min(box[0], x);
    box[1] = Math.min(box[1], y);
    box[2] = Math.max(box[2], x);
    box[3] = Math.max(box[3], y);
  }
  return box;
}

export interface AtlasShapes {
  countries: readonly AtlasCountry[];
  /** SVG outline by country. */
  paths: ReadonlyMap<string, string>;
}

const DEFAULT_GROUND = '#4b5546';
const grounds: Readonly<Record<string, string>> = map.grounds;

const roomOf = ({ box: [left, top, right, bottom] }: AtlasCountry) => (right - left) * (bottom - top);

/** The smallest last, over the country that may surround them. */
const countries = Object.entries(map.countries)
  .map(([id, path]): AtlasCountry => {
    const rings = parse(path);
    return {
      id,
      rings,
      ground: grounds[id] ?? DEFAULT_GROUND,
      box: boxOf(rings),
      isScenery: SCENERY.has(id),
    };
  })
  .sort((a, b) => roomOf(b) - roomOf(a));

export const ATLAS: AtlasShapes = {
  countries,
  paths: new Map(countries.map(({ id, rings }) => [id, rings.map(ringPath).join('')])),
};
