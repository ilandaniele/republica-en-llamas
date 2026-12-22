import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
import { pointInRing, signedArea } from '../map/rings.js';
import type { Point, Ring } from '../map/rings.js';
import { levelled } from './townGround.js';
import { delaunay } from './delaunay.js';
import { WORLD_SCALE, toWorld } from './world.js';

/** Metres to world units: about 20x vertical exaggeration so the Andes read from the strategy camera. */
const VERTICAL_SCALE = 0.1 / 1000;
export const LAND_BASE = 0.03;
const NORMAL_STEP = 1.5;

export function terrainY(x: number, y: number): number {
  return LAND_BASE + levelled(x, y) * VERTICAL_SCALE;
}

/** Lattice spacing (map units) of the province surfaces: fine enough for the Andes, cheap on phones. */
export const PROVINCE_SPACING = 5;

/** Height of the drawn ground, which is flat between the points of its lattice and so cuts through small hills. */
export function surfaceY(x: number, y: number): number {
  const west = Math.floor(x / PROVINCE_SPACING) * PROVINCE_SPACING;
  const north = Math.floor(y / PROVINCE_SPACING) * PROVINCE_SPACING;
  const [east, south] = [west + PROVINCE_SPACING, north + PROVINCE_SPACING];
  const [u, v] = [(x - west) / PROVINCE_SPACING, (y - north) / PROVINCE_SPACING];
  return (
    (terrainY(west, north) * (1 - u) + terrainY(east, north) * u) * (1 - v) +
    (terrainY(west, south) * (1 - u) + terrainY(east, south) * u) * v
  );
}

function terrainNormal(x: number, y: number): Vector3 {
  const span = 2 * NORMAL_STEP * WORLD_SCALE;
  const dx = (terrainY(x + NORMAL_STEP, y) - terrainY(x - NORMAL_STEP, y)) / span;
  const dz = (terrainY(x, y + NORMAL_STEP) - terrainY(x, y - NORMAL_STEP)) / span;
  return new Vector3(-dx, 1, -dz).normalize();
}

function distanceToRing([px, py]: Point, ring: Ring): number {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[j]!;
    const [bx, by] = ring[i]!;
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
    best = Math.min(best, Math.hypot(px - ax - t * dx, py - ay - t * dy));
  }
  return best;
}

/** Interior points on a lattice shared by every ring, so neighbouring surfaces bend the same way. */
function steinerPoints(ring: Ring, spacing: number): Point[] {
  const xs = ring.map(([x]) => x);
  const ys = ring.map(([, y]) => y);
  const points: Point[] = [];
  for (let x = Math.ceil(Math.min(...xs) / spacing) * spacing; x < Math.max(...xs); x += spacing) {
    for (let y = Math.ceil(Math.min(...ys) / spacing) * spacing; y < Math.max(...ys); y += spacing) {
      const jitter = Math.sin(x * 12.9898 + y * 78.233) * spacing * 0.08;
      const point: Point = [x + jitter, y - jitter];
      if (pointInRing(point, ring) && distanceToRing(point, ring) > spacing * 0.35) points.push(point);
    }
  }
  return points;
}

/** Splits long edges (straight provincial borders) so the triangulation follows them. */
function densify(ring: Ring, step: number): Ring {
  return ring.flatMap((point, index) => {
    const next = ring[(index + 1) % ring.length]!;
    const segments = Math.max(1, Math.ceil(Math.hypot(next[0] - point[0], next[1] - point[1]) / step));
    return Array.from({ length: segments }, (_, s): Point => [
      point[0] + ((next[0] - point[0]) * s) / segments,
      point[1] + ((next[1] - point[1]) * s) / segments,
    ]);
  });
}

interface Builder {
  positions: number[];
  normals: number[];
  uvs: number[];
  top: number[];
  walls: number[];
}

function pushVertex(builder: Builder, [x, y]: Point, height: number, normal: Vector3): number {
  const [wx, wz] = toWorld(x, y);
  builder.positions.push(wx, height, wz);
  builder.normals.push(normal.x, normal.y, normal.z);
  builder.uvs.push(wx, -wz);
  return builder.positions.length / 3 - 1;
}

function addSurface(builder: Builder, ring: Ring, { spacing, lift = 0, hidden }: SurfaceOptions) {
  const outline = densify(ring, spacing * 0.6);
  const points = [...outline, ...steinerPoints(ring, spacing)];
  const triangles = delaunay(points, spacing).filter(([a, b, c]) => {
    const [ax, ay] = points[a]!;
    const [bx, by] = points[b]!;
    const [cx, cy] = points[c]!;
    if (hidden?.(points[a]!) && hidden(points[b]!) && hidden(points[c]!)) return false;
    return pointInRing([(ax + bx + cx) / 3, (ay + by + cy) / 3], ring);
  });
  const first = builder.positions.length / 3;
  for (const point of points) {
    pushVertex(builder, point, terrainY(...point) + lift, terrainNormal(...point));
  }
  for (const [a, b, c] of triangles) {
    const [ax, ay] = points[a]!;
    const [bx, by] = points[b]!;
    const [cx, cy] = points[c]!;
    const upward = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) < 0;
    builder.top.push(first + a, first + (upward ? b : c), first + (upward ? c : b));
  }
}

/** Cliffs from the surface down to `bottom`: hide seams between shapes and show when a province lifts. */
function addWalls(builder: Builder, ring: Ring, { lift = 0, bottom, hidden }: SurfaceOptions) {
  const outward = signedArea(ring) > 0 ? 1 : -1;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j]!;
    const b = ring[i]!;
    if (hidden?.(a) && hidden(b)) continue;
    const normal = new Vector3(b[1] - a[1], 0, a[0] - b[0]).multiplyScalar(outward).normalize();
    const aTop = pushVertex(builder, a, terrainY(...a) + lift, normal);
    const bTop = pushVertex(builder, b, terrainY(...b) + lift, normal);
    const aBottom = pushVertex(builder, a, bottom, normal);
    const bBottom = pushVertex(builder, b, bottom, normal);
    if (outward > 0) builder.walls.push(aTop, bBottom, aBottom, aTop, bTop, bBottom);
    else builder.walls.push(aTop, aBottom, bBottom, aTop, bBottom, bTop);
  }
}

interface SurfaceOptions {
  spacing: number;
  lift?: number;
  bottom: number;
  /** Triangles and cliffs with every corner hidden are skipped (neighbours under Argentina). */
  hidden?: (point: Point) => boolean;
}

/** Terrain-draped surface for map rings (group 0) with cliffs below it (group 1). */
export function terrainGeometry(rings: Ring[], options: SurfaceOptions): BufferGeometry {
  const builder: Builder = { positions: [], normals: [], uvs: [], top: [], walls: [] };
  for (const ring of rings) addSurface(builder, ring, options);
  for (const ring of rings) addWalls(builder, ring, options);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(builder.positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(builder.normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(builder.uvs, 2));
  geometry.setIndex([...builder.top, ...builder.walls]);
  geometry.addGroup(0, builder.top.length, 0);
  geometry.addGroup(builder.top.length, builder.walls.length, 1);
  return geometry;
}

/** Several draped lines as loose segments, to draw them all at once. */
export function drapedSegments(lines: readonly Ring[], offset: number, step?: number): Vector3[] {
  return lines.flatMap((line) => {
    const points = drape(line, offset, step);
    return points.slice(1).flatMap((point, index) => [points[index]!, point]);
  });
}

/** Points along a line, resampled so it can follow the terrain between its vertices. */
export function drape(points: Ring, offset: number, step = 1.5): Vector3[] {
  const draped: Vector3[] = [];
  points.forEach((point, index) => {
    const next = points[index + 1];
    const segments = next
      ? Math.max(1, Math.ceil(Math.hypot(next[0] - point[0], next[1] - point[1]) / step))
      : 1;
    for (let s = 0; s < segments; s++) {
      const t = s / segments;
      const x = next ? point[0] + (next[0] - point[0]) * t : point[0];
      const y = next ? point[1] + (next[1] - point[1]) * t : point[1];
      const [wx, wz] = toWorld(x, y);
      draped.push(new Vector3(wx, terrainY(x, y) + offset, wz));
    }
  });
  return draped;
}
