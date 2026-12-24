import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import { cellPoint } from '@republica/game-engine';
import type { Point } from '../../map/rings.js';
import { toWorld } from '../world.js';
import { surfaceAt } from './cells.js';

const HALF = 4;
/** Squares each side of a cell is cut in, for its edge to fade. */
const CUTS = 3;
const LIFT = 0.012;
/** The tint grows denser towards its edge, where the day ends. */
const MIDDLE = 0.16;
const EDGE = 0.62;

/** Whether the neighbour of a cell on each side, in map units, belongs to the area too. */
const key = (x: number, y: number) => `${Math.round(x)},${Math.round(y)}`;

/** Distance from a point of a cell, in its own -1 to 1 frame, to the nearest side open to the outside. */
function edgeCloseness(
  u: number,
  v: number,
  open: { west: boolean; east: boolean; north: boolean; south: boolean },
) {
  const near = [
    open.west && (1 - u) / 2,
    open.east && (1 + u) / 2,
    open.north && (1 - v) / 2,
    open.south && (1 + v) / 2,
  ];
  return Math.max(0, ...near.map((share) => (share === false ? 0 : share)));
}

/** A tint over the water cells within reach, all in one mesh. */
export function areaGeometry(cells: Iterable<number>, tint: string): BufferGeometry {
  const middles = [...cells].map((cell): Point => cellPoint(cell));
  const inside = new Set(middles.map(([x, y]) => key(x, y)));
  const { r, g, b } = new Color(tint);
  const positions: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  for (const [cx, cy] of middles) {
    const open = {
      west: !inside.has(key(cx - HALF * 2, cy)),
      east: !inside.has(key(cx + HALF * 2, cy)),
      north: !inside.has(key(cx, cy - HALF * 2)),
      south: !inside.has(key(cx, cy + HALF * 2)),
    };
    const first = positions.length / 3;
    for (let row = 0; row <= CUTS; row++) {
      for (let column = 0; column <= CUTS; column++) {
        const [u, v] = [(column / CUTS) * 2 - 1, (row / CUTS) * 2 - 1];
        const [x, z] = toWorld(cx + u * HALF, cy + v * HALF);
        positions.push(x, surfaceAt(x, z).y + LIFT, z);
        colors.push(r, g, b, MIDDLE + (EDGE - MIDDLE) * edgeCloseness(u, v, open) ** 3);
      }
    }
    for (let row = 0; row < CUTS; row++) {
      for (let column = 0; column < CUTS; column++) {
        const corner = first + row * (CUTS + 1) + column;
        const below = corner + CUTS + 1;
        index.push(corner, below, corner + 1, corner + 1, below, below + 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
  geometry.setIndex(index);
  return geometry;
}
