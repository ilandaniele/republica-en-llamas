import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
import { smoothstep } from '../map/elevation.js';
import { signedArea } from '../map/rings.js';
import type { Point, Ring } from '../map/rings.js';
import { getTerrain, sampleShore } from '../map/terrain.js';
import { levelled } from './townGround.js';
import { delaunay } from './delaunay.js';
import { ruggedness } from './crags.js';
import { RingBands } from './ringBands.js';
import { finish } from './steps.js';
import type { Steps } from './steps.js';
import { WORLD_SCALE, toWorld } from './world.js';

/** Metres to world units: about 20x vertical exaggeration so the Andes read from the strategy camera. */
const VERTICAL_SCALE = 0.1 / 1000;
export const LAND_BASE = 0.03;
/** The edge of the land lies under the sea, so the waterline draws the coast and not the straight sides of its outline. */
const BEACH = -0.003;
/** Distances from the sea, in map units, between which the beach climbs to the height of the land. */
const BEACH_WIDTH = [0, 4.5] as const;
const NORMAL_STEP = 1.5;
/** Walls whose top is higher than this, in world units, look like the ground above. */
const CLIFF = 0.1;

export function terrainY(x: number, y: number): number {
  const { elevation, quay } = levelled(x, y);
  const height = LAND_BASE + elevation * VERTICAL_SCALE;
  // A town by the sea stands on its quays instead of sliding down a beach.
  const inland = Math.max(quay, smoothstep(...BEACH_WIDTH, sampleShore(getTerrain(), x, y)));
  return BEACH + (height - BEACH) * inland;
}

/** Lattice spacing (map units) of the province surfaces: fine enough for the Andes, cheap on phones. */
export const PROVINCE_SPACING = 5;

function terrainNormal(x: number, y: number): Vector3 {
  const span = 2 * NORMAL_STEP * WORLD_SCALE;
  const dx = (terrainY(x + NORMAL_STEP, y) - terrainY(x - NORMAL_STEP, y)) / span;
  const dz = (terrainY(x, y + NORMAL_STEP) - terrainY(x, y - NORMAL_STEP)) / span;
  return new Vector3(-dx, 1, -dz).normalize();
}

/** From this ruggedness on, a surface gets points in between those of its lattice. */
const RUGGED = 0.25;

/** Interior points on a lattice shared by every ring, so neighbouring surfaces bend the same way: denser on mountains. */
function* steinerPoints(ring: Ring, outline: RingBands, spacing: number): Steps<Point[]> {
  const xs = ring.map(([x]) => x);
  const ys = ring.map(([, y]) => y);
  const points: Point[] = [];
  const step = spacing / 2;
  const [left, top] = [Math.min(...xs), Math.min(...ys)].map((from) => Math.ceil(from / step));
  for (let column = left!; column * step < Math.max(...xs); column++) {
    for (let row = top!; row * step < Math.max(...ys); row++) {
      const [x, y] = [column * step, row * step];
      const isExtra = column % 2 !== 0 || row % 2 !== 0;
      if (isExtra && ruggedness(x, y) < RUGGED) continue;
      const jitter = Math.sin(x * 12.9898 + y * 78.233) * spacing * 0.08;
      const point: Point = [x + jitter, y - jitter];
      const room = spacing * (isExtra ? 0.2 : 0.35);
      if (outline.contains(point) && !outline.isNear(point, room)) points.push(point);
    }
    yield;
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
  /** Walls high enough to look like more mountain. */
  slopes: number[];
}

function pushVertex(builder: Builder, [x, y]: Point, height: number, normal: Vector3): number {
  const [wx, wz] = toWorld(x, y);
  builder.positions.push(wx, height, wz);
  builder.normals.push(normal.x, normal.y, normal.z);
  builder.uvs.push(wx, -wz);
  return builder.positions.length / 3 - 1;
}

function* addSurface(
  builder: Builder,
  ring: Ring,
  { spacing, lift = 0, hidden }: SurfaceOptions,
): Steps<void> {
  const outline = densify(ring, spacing * 0.6);
  const bands = new RingBands(ring, spacing);
  const points = [...outline, ...(yield* steinerPoints(ring, bands, spacing))];
  const triangles = delaunay(points, spacing).filter(([a, b, c]) => {
    const [ax, ay] = points[a]!;
    const [bx, by] = points[b]!;
    const [cx, cy] = points[c]!;
    if (hidden?.(points[a]!) && hidden(points[b]!) && hidden(points[c]!)) return false;
    return bands.contains([(ax + bx + cx) / 3, (ay + by + cy) / 3]);
  });
  yield;
  const first = builder.positions.length / 3;
  for (const point of points) {
    pushVertex(builder, point, terrainY(...point) + lift, terrainNormal(...point));
    yield;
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
function addWalls(builder: Builder, outline: Ring, { spacing, lift = 0, bottom, hidden }: SurfaceOptions) {
  const ring = densify(outline, spacing * 0.6);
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
    const side = Math.min(terrainY(...a), terrainY(...b)) > CLIFF ? builder.slopes : builder.walls;
    if (outward > 0) side.push(aTop, bBottom, aBottom, aTop, bTop, bBottom);
    else side.push(aTop, aBottom, bBottom, aTop, bBottom, bTop);
  }
}

interface SurfaceOptions {
  spacing: number;
  lift?: number;
  bottom: number;
  /** Triangles and cliffs with every corner hidden are skipped (neighbours under Argentina). */
  hidden?: (point: Point) => boolean;
}

/**
 * Terrain-draped surface for map rings (group 0) with cliffs below it (group 1), the inland ones as ground.
 * It stops often, so whoever builds a large one can let the page breathe.
 */
export function* terrainGeometrySteps(rings: Ring[], options: SurfaceOptions): Steps<BufferGeometry> {
  const builder: Builder = { positions: [], normals: [], uvs: [], top: [], walls: [], slopes: [] };
  for (const ring of rings) yield* addSurface(builder, ring, options);
  for (const ring of rings) addWalls(builder, ring, options);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(builder.positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(builder.normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(builder.uvs, 2));
  const { top, walls, slopes } = builder;
  geometry.setIndex([...top, ...walls, ...slopes]);
  geometry.addGroup(0, top.length, 0);
  geometry.addGroup(top.length, walls.length, 1);
  if (slopes.length > 0) geometry.addGroup(top.length + walls.length, slopes.length, 0);
  return geometry;
}

export const terrainGeometry = (rings: Ring[], options: SurfaceOptions): BufferGeometry =>
  finish(terrainGeometrySteps(rings, options));

type HeightAt = (x: number, y: number) => number;

/** Several draped lines as loose segments, to draw them all at once. */
export function drapedSegments(
  lines: readonly Ring[],
  offset: number,
  step?: number,
  heightAt?: HeightAt,
): Vector3[] {
  return lines.flatMap((line) => {
    const points = drape(line, offset, step, heightAt);
    return points.slice(1).flatMap((point, index) => [points[index]!, point]);
  });
}

/** Points along a line, resampled so it can follow the terrain between its vertices. */
export function drape(points: Ring, offset: number, step = 1.5, heightAt: HeightAt = terrainY): Vector3[] {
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
      draped.push(new Vector3(wx, heightAt(x, y) + offset, wz));
    }
  });
  return draped;
}
