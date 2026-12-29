import { DataTexture, LinearFilter, RedFormat } from 'three';
import { parseRings } from '../map/rings.js';
import { DETAIL_BOUNDS } from '../map/terrain.js';
import { CONQUEST_MAP } from '../palette.js';
import { finish } from './steps.js';
import type { Steps } from './steps.js';

/** How far inside its border a province still shows its party's colour strongly, in map units. */
const REACH = 7.5;
const STEP = 1;
const { x: LEFT, y: TOP, width: COLS, height: ROWS } = DETAIL_BOUNDS;

let edges: Uint8Array<ArrayBuffer> | null = null;

/** The picture of the borders, painted once and ring by ring. */
export function* provinceEdgeSteps(): Steps<Uint8Array<ArrayBuffer>> {
  if (edges) return edges;
  const distance = new Float32Array(COLS * ROWS).fill(REACH);
  const stamp = (x: number, y: number) => {
    for (let row = Math.max(0, Math.floor(y - REACH)); row <= Math.min(ROWS - 1, y + REACH); row++) {
      for (
        let column = Math.max(0, Math.floor(x - REACH));
        column <= Math.min(COLS - 1, x + REACH);
        column++
      ) {
        const texel = row * COLS + column;
        const away = Math.sqrt((column + 0.5 - x) ** 2 + (row + 0.5 - y) ** 2);
        if (away < distance[texel]!) distance[texel] = away;
      }
    }
  };
  for (const ring of CONQUEST_MAP.provinces.flatMap(({ d }) => parseRings(d))) {
    ring.forEach(([x, y], index) => {
      const [nextX, nextY] = ring[(index + 1) % ring.length]!;
      const steps = Math.ceil(Math.hypot(nextX - x, nextY - y) / STEP);
      for (let step = 0; step < steps; step++) {
        const t = step / steps;
        stamp(x + (nextX - x) * t - LEFT, y + (nextY - y) * t - TOP);
      }
    });
    yield;
  }
  edges = Uint8Array.from(distance, (away) => (away / REACH) * 255);
  return edges;
}

/** Distance to the nearest provincial border over Argentina: 0 on the border, 1 from `REACH` map units on. */
export function paintProvinceEdges(): DataTexture {
  const texture = new DataTexture(finish(provinceEdgeSteps()), COLS, ROWS, RedFormat);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
