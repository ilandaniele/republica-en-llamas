import { Color, MathUtils, Matrix4, Sphere, Vector3 } from 'three';
import type { BufferGeometry, Frustum, InstancedMesh, Material } from 'three';
import { FAR_GEOMETRY, FAR_MATERIAL, MARK, farModel } from './farModels.js';
import type { CrowdModel, FarModel } from './farModels.js';
import type { MapModels } from './models.js';
import { BUILDING_FACTOR, zoomFactor } from './zoomScale.js';

/** Camera distances at which a prop has its full size and at which nothing of it is left, in either order. */
export type Seen = readonly [full: number, gone: number];

export interface CrowdProp {
  model: CrowdModel;
  /** Placement around the site's centre. */
  matrix: Matrix4;
  tint?: Color;
  /** Without it, the prop is there from any distance. */
  seen?: Seen;
}

/** Props that stand together: they switch between detailed and simple as one. */
export interface CrowdSite {
  position: Vector3;
  props: readonly CrowdProp[];
  /** Shrinks as the camera comes close, like every building (see `zoomFactor`). */
  zoom: boolean;
}

export interface CrowdLayer {
  key: string;
  geometry: BufferGeometry;
  material: Material;
  capacity: number;
}

interface Placed {
  layer: number;
  matrix: Matrix4;
  color: Color;
  seen: Seen | undefined;
  /** Buildings pale with distance: their dark sides would clump into a smudge. */
  pales: boolean;
}

interface PlannedSite {
  position: Vector3;
  zoom: boolean;
  near: readonly Placed[];
  far: readonly Placed[];
  isNear: boolean;
  /** Whether anything of it changes size with the camera distance. */
  varies: boolean;
  /** Camera distance it was last drawn for. */
  distance: number;
}

export interface CrowdPlan {
  layers: CrowdLayer[];
  sites: PlannedSite[];
}

/** A site that is near stays so a little further out, so it does not blink at the edge. */
const NEAR_HYSTERESIS = 1.08;
/** Relative change of distance worth drawing again. */
const DISTANCE_STEP = 0.01;
/** Room around a site's centre that counts as on screen, in world units. */
const SITE_RADIUS = 0.6;
const bounds = new Sphere(undefined, SITE_RADIUS);
const WHITE = new Color('#ffffff');
const PALE = new Color('#e8dcc4');
const PALEST = 0.55;
/** Camera distances between which buildings turn pale. */
const PALING = [8, 20] as const;

/** One layer per model drawn in detail and one per simple shape, with every prop's place in both. */
export function planCrowd(sites: readonly CrowdSite[], models: MapModels | null): CrowdPlan {
  const layers: CrowdLayer[] = [];
  const indexes = new Map<string, number>();
  const stand = (key: string, geometry: BufferGeometry, material: Material): number => {
    if (!indexes.has(key)) indexes.set(key, layers.push({ key, geometry, material, capacity: 0 }) - 1);
    const index = indexes.get(key)!;
    layers[index]!.capacity++;
    return index;
  };
  const farModels = new Map<CrowdModel, FarModel>();
  const far = ({ model, matrix, tint, seen }: CrowdProp): Placed => {
    if (!farModels.has(model)) farModels.set(model, farModel(model, models));
    const { shape, fit, color } = farModels.get(model)!;
    return {
      layer: stand(shape, FAR_GEOMETRY[shape], FAR_MATERIAL),
      matrix: matrix.clone().multiply(fit),
      color: tint ? color.clone().multiply(tint) : color,
      seen,
      pales: shape === 'box',
    };
  };
  const near = (prop: CrowdProp): Placed => {
    const { model, matrix, tint = WHITE, seen } = prop;
    if (!models || model === MARK) return far(prop);
    return {
      layer: stand(model, models.geometry[model], models.material),
      matrix,
      color: tint,
      seen,
      pales: false,
    };
  };
  const planned = sites.map(({ position, zoom, props }) => ({
    position,
    zoom,
    near: models ? props.map(near) : [],
    far: props.map(far),
    isNear: false,
    varies: zoom || props.some(({ seen }) => seen),
    distance: -1,
  }));
  return { layers, sites: planned };
}

/** Picks each site's detail, if on screen, and size for the camera; false when nothing drawn would change. */
export function updateSites(
  { sites }: CrowdPlan,
  camera: Vector3,
  frustum: Frustum,
  lift: number,
  nearDistance: number,
): boolean {
  let changed = false;
  for (const site of sites) {
    const { x, y, z } = site.position;
    const distance = Math.hypot(camera.x - x, camera.y - y - lift, camera.z - z);
    bounds.center.set(x, y + lift, z);
    const isNear =
      site.near.length > 0 &&
      distance < nearDistance * (site.isNear ? NEAR_HYSTERESIS : 1) &&
      frustum.intersectsSphere(bounds);
    const isDrawn = site.distance >= 0;
    const isSameSize =
      isDrawn && (!site.varies || Math.abs(distance - site.distance) < DISTANCE_STEP * distance);
    if (isNear === site.isNear && isSameSize) continue;
    site.isNear = isNear;
    site.distance = distance;
    changed = true;
  }
  return changed;
}

/** How much of a prop is left at a distance, from 0 to 1: it grows in place instead of popping up. */
export function presence([full, gone]: Seen, distance: number): number {
  return MathUtils.smoothstep((distance - gone) / (full - gone), 0, 1);
}

const matrix = new Matrix4();
const size = new Vector3();
const color = new Color();

/** Writes every prop into the layer it is drawn with now. */
export function fillLayers({ sites }: CrowdPlan, meshes: readonly (InstancedMesh | null)[]) {
  for (const mesh of meshes) if (mesh) mesh.count = 0;
  for (const { position, zoom, distance, isNear, near, far } of sites) {
    const scale = zoom ? zoomFactor(distance, BUILDING_FACTOR) : 1;
    const paleness = PALEST * MathUtils.smoothstep(distance, ...PALING);
    for (const placed of isNear ? near : far) {
      const left = placed.seen ? presence(placed.seen, distance) : 1;
      if (left === 0) continue;
      const mesh = meshes[placed.layer]!;
      matrix
        .makeScale(scale, scale, scale)
        .setPosition(position)
        .multiply(placed.matrix)
        .scale(size.setScalar(left));
      mesh.setMatrixAt(mesh.count, matrix);
      mesh.setColorAt(
        mesh.count,
        placed.pales ? color.lerpColors(placed.color, PALE, paleness) : placed.color,
      );
      mesh.count++;
    }
  }
  for (const mesh of meshes) {
    if (!mesh) continue;
    mesh.visible = mesh.count > 0;
    if (!mesh.visible) continue;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
    mesh.computeBoundingSphere();
  }
}
