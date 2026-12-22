import { Color, Matrix4, Sphere } from 'three';
import type { BufferGeometry, Frustum, InstancedMesh, Material, Vector3 } from 'three';
import { FAR_GEOMETRY, FAR_MATERIAL, farModel } from './farModels.js';
import type { FarModel } from './farModels.js';
import type { MapModelName, MapModels } from './models.js';
import { zoomFactor } from './zoomScale.js';

export interface CrowdProp {
  model: MapModelName;
  /** Placement around the site's centre. */
  matrix: Matrix4;
  tint?: Color;
}

/** Props that stand together: they switch between detailed and simple as one. */
export interface CrowdSite {
  position: Vector3;
  props: readonly CrowdProp[];
  /** Follows the camera distance like the rest of the board pieces (see `zoomFactor`). */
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
}

interface PlannedSite {
  position: Vector3;
  zoom: boolean;
  near: readonly Placed[];
  far: readonly Placed[];
  isNear: boolean;
  scale: number;
}

export interface CrowdPlan {
  layers: CrowdLayer[];
  sites: PlannedSite[];
}

/** A site that is near stays so a little further out, so it does not blink at the edge. */
const NEAR_HYSTERESIS = 1.08;
const SCALE_STEP = 0.01;
/** Room around a site's centre that counts as on screen, in world units. */
const SITE_RADIUS = 0.6;
const bounds = new Sphere(undefined, SITE_RADIUS);
const WHITE = new Color('#ffffff');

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
  const farModels = new Map<MapModelName, FarModel>();
  const far = ({ model, matrix, tint }: CrowdProp): Placed => {
    if (!farModels.has(model)) farModels.set(model, farModel(model, models));
    const { shape, fit, color } = farModels.get(model)!;
    return {
      layer: stand(shape, FAR_GEOMETRY[shape], FAR_MATERIAL),
      matrix: matrix.clone().multiply(fit),
      color: tint ? color.clone().multiply(tint) : color,
    };
  };
  const planned = sites.map(({ position, zoom, props }) => ({
    position,
    zoom,
    near: models
      ? props.map(({ model, matrix, tint = WHITE }) => ({
          layer: stand(model, models.geometry[model], models.material),
          matrix,
          color: tint,
        }))
      : [],
    far: props.map(far),
    isNear: false,
    scale: 0,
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
    const scale = site.zoom ? zoomFactor(distance) : 1;
    if (isNear === site.isNear && Math.abs(scale - site.scale) < SCALE_STEP * scale) continue;
    site.isNear = isNear;
    site.scale = scale;
    changed = true;
  }
  return changed;
}

const matrix = new Matrix4();

/** Writes every prop into the layer it is drawn with now. */
export function fillLayers({ sites }: CrowdPlan, meshes: readonly (InstancedMesh | null)[]) {
  for (const mesh of meshes) if (mesh) mesh.count = 0;
  for (const { position, scale, isNear, near, far } of sites) {
    for (const placed of isNear ? near : far) {
      const mesh = meshes[placed.layer]!;
      matrix.makeScale(scale, scale, scale).setPosition(position).multiply(placed.matrix);
      mesh.setMatrixAt(mesh.count, matrix);
      mesh.setColorAt(mesh.count, placed.color);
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
