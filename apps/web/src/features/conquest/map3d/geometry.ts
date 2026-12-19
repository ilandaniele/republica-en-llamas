import { ExtrudeGeometry, Shape, Vector2, Vector3 } from 'three';
import { CAPITAL } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { CONQUEST_MAP, MAP_PROVINCES } from '../palette.js';

/** SVG map units to world units: the 400x830 map becomes an 8x16.6 table. */
export const WORLD_SCALE = 0.02;
export const MAP_HALF_WIDTH = (CONQUEST_MAP.width * WORLD_SCALE) / 2;
export const MAP_HALF_DEPTH = (CONQUEST_MAP.height * WORLD_SCALE) / 2;
export const SELECTED_LIFT = 0.22;
export const BADGE_HEIGHT = 0.42;

const BASE_HEIGHT = 0.1;
const POPULATION_HEIGHT = 0.3;

type Ring = [number, number][];

/** The map paths only use absolute M, L and Z commands; each subpath is one ring (islands, no holes). */
export function parseRings(d: string): Ring[] {
  const rings: Ring[] = [];
  for (const [, command, args] of d.matchAll(/([MLZ])([^MLZ]*)/g)) {
    if (command === 'Z') continue;
    const [x, y] = args!
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (command === 'M') rings.push([]);
    rings.at(-1)!.push([x!, y!]);
  }
  return rings.filter((ring) => ring.length >= 3);
}

/** World x and z for an SVG point; y is up. */
export function toWorld(x: number, y: number): [number, number] {
  return [(x - CONQUEST_MAP.width / 2) * WORLD_SCALE, (y - CONQUEST_MAP.height / 2) * WORLD_SCALE];
}

/** Shapes are drawn in the XY plane and laid flat with rotateX(-90deg), so shape y is world -z. */
function ringToShape(ring: Ring): Shape {
  return new Shape(
    ring.map(([x, y]) => {
      const [wx, wz] = toWorld(x, y);
      return new Vector2(wx, -wz);
    }),
  );
}

export function provinceGeometry(id: string, height: number): ExtrudeGeometry {
  const shapes = parseRings(MAP_PROVINCES.get(id)!.d).map(ringToShape);
  const geometry = new ExtrudeGeometry(shapes, { depth: height, bevelEnabled: false });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** Outline points along the top face, for the player's provinces and the selection. */
export function provinceOutlines(id: string, height: number): Vector3[][] {
  return parseRings(MAP_PROVINCES.get(id)!.d).map((ring) =>
    [...ring, ring[0]!].map(([x, y]) => {
      const [wx, wz] = toWorld(x, y);
      return new Vector3(wx, height + 0.004, wz);
    }),
  );
}

/** Population sets a subtle relief: Buenos Aires stands tallest, Tierra del Fuego lowest. */
export function provinceHeights(game: ConquestState): Record<string, number> {
  const provinces = Object.values(game.provinces);
  const heaviest = Math.max(...provinces.map((province) => province.weight));
  return Object.fromEntries(
    provinces.map((province) => [
      province.id,
      BASE_HEIGHT + POPULATION_HEIGHT * Math.sqrt(province.weight / heaviest),
    ]),
  );
}

export function anchor3d(id: string, height: number): Vector3 {
  const { cx, cy } = MAP_PROVINCES.get(id)!;
  const [x, z] = toWorld(cx, cy);
  return new Vector3(x, height, z);
}

/** CABA is too small for its army, so its troops stand offshore on the Rio de la Plata. */
export const CAPITAL_CALLOUT_SVG = { x: 326, y: 317 };
export const CALLOUT_HEIGHT = 0.04;

export function troopAnchor(id: string, height: number): Vector3 {
  if (id !== CAPITAL) return anchor3d(id, height);
  const [x, z] = toWorld(CAPITAL_CALLOUT_SVG.x, CAPITAL_CALLOUT_SVG.y);
  return new Vector3(x, CALLOUT_HEIGHT, z);
}
