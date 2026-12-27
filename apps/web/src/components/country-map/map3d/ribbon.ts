import { BufferGeometry, Float32BufferAttribute } from 'three';
import { valueNoise } from '../map/elevation.js';
import type { Point, Ring } from '../map/rings.js';
import { groundAt } from './ground.js';
import { toWorld } from './world.js';

export interface Ribbon {
  line: Ring;
  /** Half of its width in map units. */
  reach: number;
}

const STEP = 1.2;
/** Across the ribbon: how far from the middle each vertex is, and how solid. */
const SECTION = [
  [-1.5, 0],
  [-0.9, 1],
  [0.9, 1],
  [1.5, 0],
] as const;

/** Points along a line every `STEP`, wandering up to `meander` map units to either side. */
export function wander(line: Ring, meander: number): Point[] {
  const points = line.flatMap(([x, y], index): Point[] => {
    const next = line[index + 1];
    if (!next) return [[x, y]];
    const steps = Math.max(1, Math.ceil(Math.hypot(next[0] - x, next[1] - y) / STEP));
    return Array.from({ length: steps }, (_, step) => [
      x + ((next[0] - x) * step) / steps,
      y + ((next[1] - y) * step) / steps,
    ]);
  });
  return points.map(([x, y], index) => {
    if (index === 0 || index === points.length - 1) return [x, y];
    const sway = (seed: number) => (valueNoise(x * 0.28 + seed, y * 0.28 - seed) - 0.5) * 2 * meander;
    return [x + sway(3), y + sway(17)];
  });
}

/**
 * Strips that lie on the drawn ground with soft edges, all in one mesh: rivers and roads. `along` tells how far
 * across the strip and how far down it each vertex is, in halves of its width.
 */
export function ribbonGeometry(
  ribbons: readonly Ribbon[],
  lift: number,
  meander = 0,
  heightAt: (x: number, z: number) => number = (x, z) => groundAt(x, z).y,
): BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const alongs: number[] = [];
  const index: number[] = [];
  for (const { line, reach } of ribbons) {
    const points = wander(line, meander);
    let travelled = 0;
    points.forEach(([x, y], at) => {
      const [fromX, fromY] = points[Math.max(0, at - 1)]!;
      const [toX, toY] = points[Math.min(points.length - 1, at + 1)]!;
      const length = Math.hypot(toX - fromX, toY - fromY) || 1;
      if (at > 0) travelled += Math.hypot(x - fromX, y - fromY) / reach;
      const side: Point = [(fromY - toY) / length, (toX - fromX) / length];
      const first = positions.length / 3;
      const middle = heightAt(...toWorld(x, y));
      for (const [across, solid] of SECTION) {
        const [px, py] = [x + side[0] * across * reach, y + side[1] * across * reach];
        const [wx, wz] = toWorld(px, py);
        positions.push(wx, Math.max(middle, heightAt(wx, wz)) + lift, wz);
        colors.push(1, 1, 1, solid);
        alongs.push(across, travelled);
      }
      if (at === points.length - 1) return;
      for (let strip = 0; strip < SECTION.length - 1; strip++) {
        const corner = first + strip;
        const ahead = corner + SECTION.length;
        index.push(corner, corner + 1, ahead, corner + 1, ahead + 1, ahead);
      }
    });
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
  geometry.setAttribute('along', new Float32BufferAttribute(alongs, 2));
  geometry.setAttribute(
    'normal',
    new Float32BufferAttribute(
      positions.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  geometry.setIndex(index);
  return geometry;
}
