import type { Point } from '../map/rings.js';

type Triangle = [number, number, number];

interface Cell {
  triangle: Triangle;
  x: number;
  y: number;
  r2: number;
  alive: boolean;
}

function cellOf(points: Point[], triangle: Triangle): Cell {
  const [ax, ay] = points[triangle[0]]!;
  const [bx, by] = points[triangle[1]]!;
  const [cx, cy] = points[triangle[2]]!;
  const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)) || 1e-12;
  const a2 = ax * ax + ay * ay;
  const b2 = bx * bx + by * by;
  const c2 = cx * cx + cy * cy;
  const x = (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d;
  const y = (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d;
  return { triangle, x, y, r2: (ax - x) ** 2 + (ay - y) ** 2, alive: true };
}

/** Circumcircles bucketed on a grid so each insertion only tests nearby triangles. */
class CircleIndex {
  private readonly buckets = new Map<number, Cell[]>();
  private readonly large: Cell[] = [];
  private readonly living = new Set<Cell>();

  constructor(private readonly size: number) {}

  add(cell: Cell) {
    this.living.add(cell);
    const r = Math.sqrt(cell.r2);
    if (r > this.size * 4) {
      this.large.push(cell);
      return;
    }
    for (let i = Math.floor((cell.x - r) / this.size); i <= Math.floor((cell.x + r) / this.size); i++) {
      for (let j = Math.floor((cell.y - r) / this.size); j <= Math.floor((cell.y + r) / this.size); j++) {
        const key = i * 100_003 + j;
        const bucket = this.buckets.get(key);
        if (bucket) bucket.push(cell);
        else this.buckets.set(key, [cell]);
      }
    }
  }

  containing(x: number, y: number): Cell[] {
    const key = Math.floor(x / this.size) * 100_003 + Math.floor(y / this.size);
    const near = this.buckets.get(key) ?? [];
    const found = new Set<Cell>();
    for (const list of [near, this.large]) {
      for (const cell of list) {
        if (cell.alive && (x - cell.x) ** 2 + (y - cell.y) ** 2 <= cell.r2) found.add(cell);
      }
    }
    return [...found];
  }

  remove(cell: Cell) {
    cell.alive = false;
    this.living.delete(cell);
  }

  alive(): Cell[] {
    return [...this.living];
  }
}

function noise(i: number): number {
  const h = Math.sin(i * 91.7 + 13.1) * 43758.5453;
  return h - Math.floor(h);
}

/** Deterministic shuffle: random insertion order keeps the circumcircles small. */
function shuffled(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i).sort((a, b) => noise(a) - noise(b));
}

/** Imperceptible nudge: straight borders and lattices put points on one line or circle, where rounding tears holes. */
const NUDGE = 1e-3;

const nudged = ([x, y]: Point, index: number, spacing: number): Point => [
  x + (noise(index + 0.5) - 0.5) * NUDGE * spacing,
  y + (noise(index + 0.25) - 0.5) * NUDGE * spacing,
];

/**
 * Bowyer-Watson Delaunay triangulation: even triangles where ear clipping with Steiner points
 * leaves long slivers. `spacing` is the typical gap between points and sizes the search grid.
 */
export function delaunay(input: Point[], spacing: number): Triangle[] {
  const xs = input.map(([x]) => x);
  const ys = input.map(([, y]) => y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const size = Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY) * 20 + 10;
  const n = input.length;
  const points: Point[] = [
    ...input.map((point, index) => nudged(point, index, spacing)),
    [minX - size, minY - size],
    [minX + size * 2, minY - size],
    [minX - size, minY + size * 2],
  ];
  const index = new CircleIndex(spacing * 2);
  index.add(cellOf(points, [n, n + 1, n + 2]));

  for (const p of shuffled(n)) {
    const [px, py] = points[p]!;
    const edges = new Map<number, [number, number]>();
    for (const cell of index.containing(px, py)) {
      index.remove(cell);
      const [a, b, c] = cell.triangle;
      for (const [u, v] of [
        [a, b],
        [b, c],
        [c, a],
      ] as const) {
        const key = Math.min(u, v) * (n + 3) + Math.max(u, v);
        if (edges.has(key)) edges.delete(key);
        else edges.set(key, [u, v]);
      }
    }
    for (const [u, v] of edges.values()) index.add(cellOf(points, [u, v, p]));
  }
  return index
    .alive()
    .map((cell) => cell.triangle)
    .filter(([a, b, c]) => a < n && b < n && c < n);
}
