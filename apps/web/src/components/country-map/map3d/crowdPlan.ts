import { Color, MathUtils, Matrix4, Sphere, Vector3 } from 'three';
import type { BufferGeometry, Frustum, InstancedMesh, Material } from 'three';
import { FAR_GEOMETRY, FAR_MATERIAL, MARK, farModel } from './farModels.js';
import type { CrowdModel, FarModel } from './farModels.js';
import { materialOf } from './models.js';
import type { MapModelName, MapModels } from './models.js';
import { provinceLift } from './provinceLift.js';
import { SHADOW_GEOMETRY, SHADOW_MATERIAL, shadowUnder } from './shadow.js';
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
  /** Part of a town's ground, which from afar is painted on the terrain. */
  isGround?: boolean;
  /** Casts a soft shadow on the ground while drawn as a model. */
  hasShadow?: boolean;
}

/** Props that stand together: they change their level of detail as one. */
export interface CrowdSite {
  position: Vector3;
  props: readonly CrowdProp[];
  /** Shrinks as the camera comes close, like every building (see `zoomFactor`). */
  zoom: boolean;
  /** The province it rises with when that one is selected, for sites drawn apart from its block. */
  province?: string | null | undefined;
}

export interface CrowdLayer {
  key: string;
  geometry: BufferGeometry;
  material: Material;
  capacity: number;
  /** A real model, which casts and takes shadows, and not one of the shapes seen from afar. */
  isSolid: boolean;
}

interface Placed {
  layer: number;
  matrix: Matrix4;
  color: Color;
  seen: Seen | undefined;
  /** Buildings pale with distance: their dark sides would clump into a smudge. */
  pales: boolean;
}

interface PlannedSite extends Pick<CrowdSite, 'position' | 'zoom' | 'province'> {
  /** The props as simple shapes, as light models and in full detail; shapes alone without models. */
  levels: readonly (readonly Placed[])[];
  level: number;
  /** Whether anything of it changes size with the camera distance. */
  varies: boolean;
  /** Camera distance it was last drawn for. */
  distance: number;
  /** How far its province was raised when last drawn. */
  lift: number;
}

export interface CrowdPlan {
  layers: CrowdLayer[];
  sites: PlannedSite[];
}

/** From here on the smallest parts of a model are under a pixel. */
export const FULL_DETAIL = 2.6;
/** A site keeps its detail a little further out, so it does not blink at the edge. */
const DETAIL_HYSTERESIS = 1.08;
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

/** One layer per model and level of detail and one per simple shape, with every prop's place in each. */
export function planCrowd(sites: readonly CrowdSite[], models: MapModels | null): CrowdPlan {
  const layers: CrowdLayer[] = [];
  const indexes = new Map<string, number>();
  const stand = (key: string, geometry: BufferGeometry, material: Material, isSolid = false): number => {
    if (!indexes.has(key))
      indexes.set(key, layers.push({ key, geometry, material, capacity: 0, isSolid }) - 1);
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
  const detailed =
    (loaded: MapModels, detail: 'light' | 'geometry') =>
    (prop: CrowdProp): Placed => {
      const { model, matrix, tint = WHITE, seen } = prop;
      if (model === MARK) return far(prop);
      const geometry = loaded[detail][model];
      return {
        layer: stand(geometry.uuid, geometry, materialOf(loaded, model), true),
        matrix,
        color: tint,
        seen,
        pales: false,
      };
    };
  const shadow = (loaded: MapModels, { model, matrix, seen }: CrowdProp): Placed => ({
    layer: stand('shadow', SHADOW_GEOMETRY, SHADOW_MATERIAL),
    matrix: matrix.clone().multiply(shadowUnder(loaded.geometry[model as MapModelName])),
    color: WHITE,
    seen,
    pales: false,
  });
  const levelsOf = (props: readonly CrowdProp[]) => {
    const distant = props.filter(({ isGround }) => !isGround).map(far);
    if (!models) return [distant];
    const shaded = props.filter(({ hasShadow }) => hasShadow);
    const close = (detail: 'light' | 'geometry') => [
      ...props.map(detailed(models, detail)),
      ...shaded.map((prop) => shadow(models, prop)),
    ];
    return [distant, close('light'), close('geometry')];
  };
  const planned = sites.map(({ position, zoom, province, props }) => ({
    position,
    zoom,
    province,
    levels: levelsOf(props),
    level: 0,
    lift: 0,
    varies: zoom || props.some(({ seen }) => seen),
    distance: -1,
  }));
  return { layers, sites: planned };
}

/** How much detail a site on screen deserves at a distance. */
function levelAt({ level, levels }: PlannedSite, distance: number, nearDistance: number): number {
  const reaches = (wanted: number, limit: number) =>
    levels.length > wanted && distance < limit * (level >= wanted ? DETAIL_HYSTERESIS : 1);
  if (reaches(2, Math.min(FULL_DETAIL, nearDistance))) return 2;
  return reaches(1, nearDistance) ? 1 : 0;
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
    const raised = provinceLift(site.province);
    const height = y + lift + raised;
    const distance = Math.hypot(camera.x - x, camera.y - height, camera.z - z);
    bounds.center.set(x, height, z);
    const level = frustum.intersectsSphere(bounds) ? levelAt(site, distance, nearDistance) : 0;
    const isDrawn = site.distance >= 0;
    const isSameSize =
      isDrawn && (!site.varies || Math.abs(distance - site.distance) < DISTANCE_STEP * distance);
    if (level === site.level && isSameSize && raised === site.lift) continue;
    site.level = level;
    site.lift = raised;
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
  for (const { position, zoom, distance, lift, level, levels } of sites) {
    const scale = zoom ? zoomFactor(distance, BUILDING_FACTOR) : 1;
    const paleness = PALEST * MathUtils.smoothstep(distance, ...PALING);
    for (const placed of levels[level]!) {
      const left = placed.seen ? presence(placed.seen, distance) : 1;
      if (left === 0) continue;
      const mesh = meshes[placed.layer]!;
      matrix
        .makeScale(scale, scale, scale)
        .setPosition(position.x, position.y + lift, position.z)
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
