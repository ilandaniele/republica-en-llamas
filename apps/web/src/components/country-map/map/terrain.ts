import { CONQUEST_MAP } from '../palette.js';
import heightData from '../../../assets/terrain-heights.json';
import { NEIGHBOURS, UNITS_PER_DEGREE } from './geography.js';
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
  /** Distance from the land to the nearest sea, in map units (0 at sea). */
  shore: Float32Array;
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

/** One sweep of the chamfer transform: forward looks up and left, backward down and right. */
function chamferPass(distance: Float32Array, backward: boolean) {
  const sign = backward ? -1 : 1;
  const [firstCol, lastCol] = backward ? [COLS - 1, 0] : [0, COLS - 1];
  const firstRow = backward ? ROWS - 1 : 0;
  for (let n = 0; n < ROWS; n++) {
    const row = firstRow + n * sign;
    const above = -COLS * sign;
    for (let m = 0; m < COLS; m++) {
      const col = firstCol + m * sign;
      const i = row * COLS + col;
      let nearest = distance[i]!;
      if (col !== firstCol) nearest = Math.min(nearest, distance[i - sign]! + 1);
      if (n > 0) {
        nearest = Math.min(nearest, distance[i + above]! + 1);
        if (col !== firstCol) nearest = Math.min(nearest, distance[i + above - sign]! + Math.SQRT2);
        if (col !== lastCol) nearest = Math.min(nearest, distance[i + above + sign]! + Math.SQRT2);
      }
      distance[i] = nearest;
    }
  }
}

/** Distance from every cell to the nearest one of land, or of sea, in map units. */
function distanceTo(isLand: boolean, land: Uint8Array): Float32Array {
  const distance = new Float32Array(COLS * ROWS);
  for (let i = 0; i < land.length; i++) distance[i] = (land[i] !== 0) === isLand ? 0 : 1e6;
  chamferPass(distance, false);
  chamferPass(distance, true);
  for (let i = 0; i < distance.length; i++) distance[i]! *= STEP;
  return distance;
}

/**
 * Real heights (NOAA ETOPO1) of every cell, written by art/blender/terrain_heights.py: the square root of each,
 * as a step from the one before it.
 */
function readHeights(land: Uint8Array): Float32Array {
  const elevation = new Float32Array(land.length);
  const steps = atob(heightData.heights);
  let coded = 0;
  for (let i = 0; i < land.length; i++) {
    coded = (coded + steps.charCodeAt(i)) & 255;
    if (land[i]) elevation[i] = (coded / 255) ** 2 * heightData.top;
  }
  return elevation;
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
  const elevation = readHeights(land);
  return {
    cols: COLS,
    rows: ROWS,
    land,
    elevation,
    shade: hillshade(elevation),
    coast: distanceTo(true, land),
    shore: distanceTo(false, land),
  };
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

/** Bilinear value of a raster of the terrain at a map point. */
function sample(raster: Float32Array, x: number, y: number): number {
  const gx = Math.min(COLS - 1.001, Math.max(0, (x - TERRAIN_BOUNDS.x) / STEP - 0.5));
  const gy = Math.min(ROWS - 1.001, Math.max(0, (y - TERRAIN_BOUNDS.y) / STEP - 0.5));
  const col = Math.floor(gx);
  const row = Math.floor(gy);
  const tx = gx - col;
  const ty = gy - row;
  const i = row * COLS + col;
  const top = raster[i]! + (raster[i + 1]! - raster[i]!) * tx;
  const bottom = raster[i + COLS]! + (raster[i + COLS + 1]! - raster[i + COLS]!) * tx;
  return top + (bottom - top) * ty;
}

/** Elevation in metres at a map point; sea and points off the raster read 0. */
export const sampleElevation = (terrain: Terrain, x: number, y: number): number =>
  sample(terrain.elevation, x, y);

/** Map units from a point on land to the sea. */
export const sampleShore = (terrain: Terrain, x: number, y: number): number => sample(terrain.shore, x, y);
