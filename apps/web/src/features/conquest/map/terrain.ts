import { CONQUEST_MAP } from '../palette.js';
import { elevationAt } from './elevation.js';
import { NEIGHBOURS, UNITS_PER_DEGREE, unproject } from './geography.js';
import { parseRings } from './rings.js';
import type { Ring } from './rings.js';

/** Terrain raster in map units: the whole of South America. */
export const TERRAIN_BOUNDS = { x: -280, y: -900, width: 1120, height: 1800 } as const;
/** Argentina and its surroundings, which the 3D map covers with a sharper ground image. */
export const DETAIL_BOUNDS = { x: -40, y: -40, width: 480, height: 920 } as const;
const STEP = 2;
const COLS = TERRAIN_BOUNDS.width / STEP;
const ROWS = TERRAIN_BOUNDS.height / STEP;
const METRES_PER_UNIT = 111_000 / UNITS_PER_DEGREE;
const SHADE_EXAGGERATION = 6;
/** Sun from the north-west, the cartographic convention, 45 degrees up. */
const LIGHT = [-0.5, -0.5, Math.SQRT1_2] as const;
const FLAT_SHADE = LIGHT[2];

export const LAND_ARGENTINA = 1;
export const LAND_NEIGHBOUR = 2;

export interface Terrain {
  cols: number;
  rows: number;
  /** 0 sea, 1 Argentina, 2 neighbouring country. */
  land: Uint8Array;
  /** Metres above sea level. */
  elevation: Float32Array;
  /** Hillshade relative to flat ground, about -0.7 (shadow) to 0.3 (lit). */
  shade: Float32Array;
  /** Distance from the sea to the nearest coast, in map units (0 on land). */
  coast: Float32Array;
}

interface Edge {
  top: number;
  bottom: number;
  x: number;
  slope: number;
}

/** Scanline fill with a sorted edge list, so each row only visits the edges that cross it. */
function fillRings(land: Uint8Array, rings: Ring[], value: number) {
  const edges: Edge[] = rings
    .flatMap((ring) =>
      ring.map(([x1, y1], i): Edge => {
        const [x2, y2] = ring[(i + 1) % ring.length]!;
        const [a, b] =
          y1 < y2
            ? [
                [x1, y1],
                [x2, y2],
              ]
            : [
                [x2, y2],
                [x1, y1],
              ];
        return { top: a[1]!, bottom: b[1]!, x: a[0]!, slope: (b[0]! - a[0]!) / (b[1]! - a[1]! || 1) };
      }),
    )
    .filter((edge) => edge.bottom > edge.top)
    .sort((a, b) => a.top - b.top);
  let next = 0;
  let active: Edge[] = [];
  const crossings: number[] = [];
  for (let row = 0; row < ROWS; row++) {
    const y = TERRAIN_BOUNDS.y + (row + 0.5) * STEP;
    while (next < edges.length && edges[next]!.top <= y) active.push(edges[next++]!);
    active = active.filter((edge) => edge.bottom > y);
    crossings.length = 0;
    for (const edge of active) if (edge.top <= y) crossings.push(edge.x + (y - edge.top) * edge.slope);
    crossings.sort((a, b) => a - b);
    for (let k = 0; k + 1 < crossings.length; k += 2) {
      const from = Math.max(0, Math.ceil((crossings[k]! - TERRAIN_BOUNDS.x) / STEP - 0.5));
      const to = Math.min(COLS - 1, Math.floor((crossings[k + 1]! - TERRAIN_BOUNDS.x) / STEP - 0.5));
      for (let col = from; col <= to; col++) land[row * COLS + col] = value;
    }
  }
}

function hillshade(elevation: Float32Array): Float32Array {
  const shade = new Float32Array(COLS * ROWS);
  const span = 2 * STEP * METRES_PER_UNIT;
  for (let row = 1; row < ROWS - 1; row++) {
    for (let col = 1; col < COLS - 1; col++) {
      const i = row * COLS + col;
      const dx = ((elevation[i + 1]! - elevation[i - 1]!) / span) * SHADE_EXAGGERATION;
      const dy = ((elevation[i + COLS]! - elevation[i - COLS]!) / span) * SHADE_EXAGGERATION;
      const length = Math.hypot(dx, dy, 1);
      shade[i] = (-dx * LIGHT[0] - dy * LIGHT[1] + LIGHT[2]) / length - FLAT_SHADE;
    }
  }
  return shade;
}

const CHAMFER = [
  [-1, 0, 1],
  [0, -1, 1],
  [-1, -1, Math.SQRT2],
  [1, -1, Math.SQRT2],
] as const;

/** One sweep of the chamfer transform: forward looks up and left, backward down and right. */
function chamferPass(distance: Float32Array, backward: boolean) {
  const sign = backward ? -1 : 1;
  for (let n = 0; n < distance.length; n++) {
    const i = backward ? distance.length - 1 - n : n;
    const col = i % COLS;
    const row = (i - col) / COLS;
    for (const [dc, dr, cost] of CHAMFER) {
      const c = col + dc * sign;
      const r = row + dr * sign;
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue;
      const candidate = distance[r * COLS + c]! + cost;
      if (candidate < distance[i]!) distance[i] = candidate;
    }
  }
}

/** Distance from every sea cell to the nearest land cell, in map units. */
function coastDistance(land: Uint8Array): Float32Array {
  const distance = new Float32Array(COLS * ROWS);
  for (let i = 0; i < land.length; i++) distance[i] = land[i] ? 0 : 1e6;
  chamferPass(distance, false);
  chamferPass(distance, true);
  for (let i = 0; i < distance.length; i++) distance[i]! *= STEP;
  return distance;
}

const BORDER_LATITUDES = [-52.1, -23.4] as const;
const BORDER_SMOOTHING_ROWS = 4;

/** Per raster row, the westernmost Argentine cell: the Andes crest follows the border with Chile. */
function chileanBorder(land: Uint8Array): (number | undefined)[] {
  const west = Array.from({ length: ROWS }, (_, row) => {
    const lat = unproject(0, TERRAIN_BOUNDS.y + (row + 0.5) * STEP)[1];
    if (lat < BORDER_LATITUDES[0] || lat > BORDER_LATITUDES[1]) return undefined;
    const col = land.subarray(row * COLS, (row + 1) * COLS).indexOf(LAND_ARGENTINA);
    return col < 0 ? undefined : TERRAIN_BOUNDS.x + (col + 0.5) * STEP;
  });
  return west.map((x, row) => {
    if (x === undefined) return undefined;
    const window = west
      .slice(Math.max(0, row - BORDER_SMOOTHING_ROWS), row + BORDER_SMOOTHING_ROWS + 1)
      .filter((value) => value !== undefined);
    const mean = window.reduce((sum, value) => sum + value, 0) / window.length;
    return unproject(mean, 0)[0];
  });
}

/** Provinces are traced apart, so where three meet a lone cell can be left empty: it is not a lake. */
function closePinholes(land: Uint8Array) {
  for (let i = COLS; i < land.length - COLS; i++) {
    if (!land[i] && land[i - 1] && land[i + 1] && land[i - COLS] && land[i + COLS]) land[i] = land[i - 1]!;
  }
}

function buildTerrain(): Terrain {
  const land = new Uint8Array(COLS * ROWS);
  fillRings(land, [...NEIGHBOURS], LAND_NEIGHBOUR);
  fillRings(
    land,
    CONQUEST_MAP.provinces.flatMap(({ d }) => parseRings(d)),
    LAND_ARGENTINA,
  );
  closePinholes(land);
  const border = chileanBorder(land);
  const elevation = new Float32Array(COLS * ROWS);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const i = row * COLS + col;
      if (!land[i]) continue;
      const [lon, lat] = unproject(
        TERRAIN_BOUNDS.x + (col + 0.5) * STEP,
        TERRAIN_BOUNDS.y + (row + 0.5) * STEP,
      );
      elevation[i] = elevationAt(lon, lat, border[row]);
    }
  }
  return { cols: COLS, rows: ROWS, land, elevation, shade: hillshade(elevation), coast: coastDistance(land) };
}

let cached: Terrain | null = null;

/** Built once per session (a few tens of milliseconds) and shared by the 2D and 3D maps. */
export function getTerrain(): Terrain {
  cached ??= buildTerrain();
  return cached;
}

/** What covers a map point: sea (0), Argentina (1) or a neighbouring country (2). */
export function landAt(terrain: Terrain, x: number, y: number): number {
  const col = Math.floor((x - TERRAIN_BOUNDS.x) / STEP);
  const row = Math.floor((y - TERRAIN_BOUNDS.y) / STEP);
  if (col < 0 || row < 0 || col >= COLS || row >= ROWS) return 0;
  return terrain.land[row * COLS + col]!;
}

/** Bilinear elevation in metres at a map point; sea and points off the raster read 0. */
export function sampleElevation(terrain: Terrain, x: number, y: number): number {
  const gx = Math.min(COLS - 1.001, Math.max(0, (x - TERRAIN_BOUNDS.x) / STEP - 0.5));
  const gy = Math.min(ROWS - 1.001, Math.max(0, (y - TERRAIN_BOUNDS.y) / STEP - 0.5));
  const col = Math.floor(gx);
  const row = Math.floor(gy);
  const tx = gx - col;
  const ty = gy - row;
  const i = row * COLS + col;
  const { elevation: e } = terrain;
  const top = e[i]! + (e[i + 1]! - e[i]!) * tx;
  const bottom = e[i + COLS]! + (e[i + COLS + 1]! - e[i + COLS]!) * tx;
  return top + (bottom - top) * ty;
}
