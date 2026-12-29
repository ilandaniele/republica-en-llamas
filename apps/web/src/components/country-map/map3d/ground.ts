import { Vector3 } from 'three';
import type { BufferGeometry } from 'three';
import type { Point } from '../map/rings.js';
import { MAP_PROVINCES } from '../palette.js';
import { getTerrain, landAt } from '../map/terrain.js';
import { neighbourGeometry, provinceGeometry } from './geometry.js';
import { terrainY } from './terrainMesh.js';
import { toMap, toWorld } from './world.js';

/** The ground at a place, as it is drawn. */
export interface Ground {
  y: number;
  normal: Vector3;
  /** Province it belongs to, or null abroad. */
  province: string | null;
  /** False where nothing is drawn: the sea, or a gap between two coasts. */
  isLand: boolean;
}
export type GroundAt = (x: number, z: number) => Ground;

type Corner = readonly [x: number, y: number, z: number];
interface Facet {
  corners: readonly [Corner, Corner, Corner];
  province: string | null;
}

/** Side of the squares that sort the facets, in world units. */
const SQUARE = 0.2;
/** Share of a facet outside its edges that still counts, so places on a seam are never missed. */
const SEAM = 1e-6;
const UP = new Vector3(0, 1, 0);
const square = (value: number) => Math.floor(value / SQUARE);
/** Wide enough for every row of squares of the map. */
const ROWS = 4096;
const keyOf = (column: number, row: number) => column * ROWS + row;

let facets: Map<number, Facet[]> | null = null;

function addFacets(into: Map<number, Facet[]>, geometry: BufferGeometry, province: string | null) {
  const { position } = geometry.attributes;
  const index = geometry.index!;
  const corner = (at: number): Corner => {
    const vertex = index.getX(at);
    return [position!.getX(vertex), position!.getY(vertex), position!.getZ(vertex)];
  };
  const [surface] = geometry.groups;
  for (let at = surface!.start; at < surface!.start + surface!.count; at += 3) {
    const facet: Facet = { corners: [corner(at), corner(at + 1), corner(at + 2)], province };
    const xs = facet.corners.map(([x]) => square(x));
    const zs = facet.corners.map(([, , z]) => square(z));
    for (let column = Math.min(...xs); column <= Math.max(...xs); column++) {
      for (let row = Math.min(...zs); row <= Math.max(...zs); row++) {
        const key = keyOf(column, row);
        const list = into.get(key);
        if (list) list.push(facet);
        else into.set(key, [facet]);
      }
    }
  }
}

function drawnFacets(): Map<number, Facet[]> {
  if (facets) return facets;
  facets = new Map();
  for (const id of MAP_PROVINCES.keys()) addFacets(facets, provinceGeometry(id), id);
  addFacets(facets, neighbourGeometry(), null);
  return facets;
}

/** Height of a facet at a place, or null outside it. */
function heightOn({ corners }: Facet, x: number, z: number): number | null {
  const a = corners[0];
  const b = corners[1];
  const c = corners[2];
  const area = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
  if (area === 0) return null;
  const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / area;
  if (u < -SEAM) return null;
  const v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / area;
  const w = 1 - u - v;
  return v < -SEAM || w < -SEAM ? null : u * a[1] + v * b[1] + w * c[1];
}

function normalOf({ corners: [a, b, c] }: Facet): Vector3 {
  const ab = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const ac = new Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
  const normal = ab.cross(ac).normalize();
  return normal.y < 0 ? normal.negate() : normal;
}

/**
 * The surface the player sees at a place. It is made of flat facets that cut through small hills, so anything
 * that stands on the map has to ask here: the terrain's own height would leave it floating or buried.
 */
export const groundAt: GroundAt = (x, z) => {
  let top: { facet: Facet; y: number } | null = null;
  for (const facet of drawnFacets().get(keyOf(square(x), square(z))) ?? []) {
    const y = heightOn(facet, x, z);
    if (y !== null && (!top || y > top.y)) top = { facet, y };
  }
  if (!top) return { y: terrainY(...toMap(x, z)), normal: UP, province: null, isLand: false };
  return { y: top.y, normal: normalOf(top.facet), province: top.facet.province, isLand: true };
};

const SEARCH_RADIUS = 40;
const SEARCH_DIRECTIONS = 16;
const ROUND = Array.from({ length: 8 }, (_, step): Point => {
  const angle = (step / 8) * Math.PI * 2;
  return [Math.cos(angle), Math.sin(angle)];
});

/** The closest place to a map point with drawn land of the right owner under it and `room` map units around it. */
export function nearestGround(
  [px, py]: Point,
  room: number,
  isHome: (province: string | null) => boolean = () => true,
): Point {
  const isFirm = (x: number, y: number) => {
    const { isLand, province } = groundAt(...toWorld(x, y));
    return isLand && isHome(province);
  };
  for (let radius = 0; radius <= SEARCH_RADIUS; radius++) {
    for (let step = 0; step < SEARCH_DIRECTIONS; step++) {
      const angle = (step / SEARCH_DIRECTIONS) * Math.PI * 2;
      const x = px + Math.cos(angle) * radius;
      const y = py + Math.sin(angle) * radius;
      const isDry = landAt(getTerrain(), x, y) !== 0 && isFirm(x, y);
      if (isDry && ROUND.every(([dx, dy]) => isFirm(x + dx * room, y + dy * room))) return [x, y];
    }
  }
  return [px, py];
}

/** Height of the drawn ground at a map point. */
export const drawnHeight = (x: number, y: number) => groundAt(...toWorld(x, y)).y;

/** Ground for what stands on a level platform instead of the terrain. */
export const levelGround =
  (y: number): GroundAt =>
  () => ({ y, normal: UP, province: null, isLand: true });
