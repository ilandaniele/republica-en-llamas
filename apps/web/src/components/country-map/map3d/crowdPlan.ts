import { Color, MathUtils, Sphere, Vector3 } from 'three';
import type { BufferGeometry, Frustum, InstancedMesh, Material, Matrix4 } from 'three';
import { FAR_GEOMETRY, FAR_MATERIAL, MARK, farModel } from './farModels.js';
import type { CrowdModel, FarModel } from './farModels.js';
import { materialOf } from './models.js';
import type { MapModelName, MapModels } from './models.js';
import { isBehindLand } from './occlusion.js';
import type { Standpoint } from './occlusion.js';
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
  /** Camera distance from which it is drawn with simple shapes. */
  near: number;
}

export interface CrowdLayer {
  key: string;
  geometry: BufferGeometry;
  material: Material;
  capacity: number;
  /** A real model, which casts and takes shadows, and not one of the shapes seen from afar. */
  isSolid: boolean;
  /** Too low for the water to show its reflection. */
  isLow: boolean;
}

interface Placed {
  layer: number;
  matrix: Matrix4;
  color: Color;
  seen: Seen | undefined;
  /** Buildings pale with distance: their dark sides would clump into a smudge. */
  pales: boolean;
}

interface PlannedSite extends Pick<CrowdSite, 'position' | 'zoom' | 'near'>, Standpoint {
  /** The props as simple shapes, as light models and in full detail; shapes alone without models. */
  levels: readonly (readonly Placed[])[];
  level: number;
  /** Whether anything of it changes size with the camera distance. */
  varies: boolean;
  /** Camera distance it was last drawn for. */
  distance: number;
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
/** Size of a model at its own scale until it loads, more than any of them. */
const MODEL_SPAN = 0.3;
/** Length of a shadow for each unit of height, which can enter the picture before what casts it. */
const SHADOW_LENGTH = 1.5;
/** How far off the screen a site is already drawn, for each unit of distance. */
const MARGIN = 0.05;
/** Out of the picture: not drawn at all. */
export const UNSEEN = -1;
const bounds = new Sphere();
/** Houses, streets and parks are lower than this; blocks of flats and trees are not. */
const LOW = 0.045;
const WHITE = new Color('#ffffff');
const PALE = new Color('#e8dcc4');
const PALEST = 0.55;
/** Camera distances between which buildings turn pale. */
const PALING = [8, 20] as const;

const spot = new Vector3();

/** How far from its centre and how high a site goes at its largest. */
function extentOf({ props, zoom }: CrowdSite, models: MapModels | null): Pick<Standpoint, 'reach' | 'top'> {
  let [reach, top] = [0, 0];
  for (const { model, matrix } of props) {
    const { x, y, z } = spot.setFromMatrixPosition(matrix);
    const scale = matrix.getMaxScaleOnAxis();
    const box = model === MARK ? FAR_GEOMETRY.mark.boundingBox : models?.geometry[model].boundingBox;
    const span = box ? Math.max(box.min.length(), box.max.length()) : MODEL_SPAN;
    reach = Math.max(reach, Math.hypot(x, z) + scale * span);
    top = Math.max(top, y + scale * (box?.max.y ?? MODEL_SPAN));
  }
  const largest = zoom ? BUILDING_FACTOR : 1;
  return { reach: reach * largest, top: top * largest };
}

/** One layer per model and level of detail and one per simple shape, with every prop's place in each. */
export function planCrowd(sites: readonly CrowdSite[], models: MapModels | null): CrowdPlan {
  const layers: CrowdLayer[] = [];
  const indexes = new Map<string, number>();
  const stand = (key: string, geometry: BufferGeometry, material: Material, isSolid = false): number => {
    if (!indexes.has(key)) {
      const isLow = isSolid && (geometry.boundingBox?.max.y ?? Infinity) < LOW;
      indexes.set(key, layers.push({ key, geometry, material, capacity: 0, isSolid, isLow }) - 1);
    }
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
  const planned = sites.map((site) => ({
    position: site.position,
    zoom: site.zoom,
    near: site.near,
    ...extentOf(site, models),
    levels: levelsOf(site.props),
    level: UNSEEN,
    varies: site.zoom || site.props.some(({ seen }) => seen),
    distance: -1,
  }));
  return { layers, sites: planned };
}

/** How much detail a site on screen deserves at a distance. */
function levelAt({ level, levels, near }: PlannedSite, distance: number): number {
  const reaches = (wanted: number, limit: number) =>
    levels.length > wanted && distance < limit * (level >= wanted ? DETAIL_HYSTERESIS : 1);
  if (reaches(2, Math.min(FULL_DETAIL, near))) return 2;
  return reaches(1, near) ? 1 : 0;
}

/**
 * The detail a site is drawn with, UNSEEN when it is off the screen by more than `margin` of its distance or when it
 * is a detailed one behind a mountain: simple shapes cost less than finding out.
 */
function wantedLevel(site: PlannedSite, distance: number, camera: Vector3, frustum: Frustum, margin = 0) {
  bounds.center.copy(site.position);
  bounds.radius = Math.max(site.reach, site.top) + site.top * SHADOW_LENGTH + margin * distance;
  if (!frustum.intersectsSphere(bounds)) return UNSEEN;
  const level = levelAt(site, distance);
  return level > 0 && isBehindLand(site, camera) ? UNSEEN : level;
}

/**
 * Picks each site's detail and size for the camera; false when what is drawn still serves. Drawing again sends every
 * site to the graphics card, so it takes in those about to enter the picture and waits until one is missing.
 */
export function updateSites({ sites }: CrowdPlan, camera: Vector3, frustum: Frustum): boolean {
  const isOutdated = sites.some((site) => {
    const distance = camera.distanceTo(site.position);
    const level = wantedLevel(site, distance, camera, frustum);
    if (level === UNSEEN) return false;
    return (
      level !== site.level || (site.varies && Math.abs(distance - site.distance) >= DISTANCE_STEP * distance)
    );
  });
  if (!isOutdated) return false;
  for (const site of sites) {
    site.distance = camera.distanceTo(site.position);
    site.level = wantedLevel(site, site.distance, camera, frustum, MARGIN);
  }
  return true;
}

/** How much of a prop is left at a distance, from 0 to 1: it grows in place instead of popping up. */
export function presence([full, gone]: Seen, distance: number): number {
  return MathUtils.smoothstep((distance - gone) / (full - gone), 0, 1);
}

/** Writes a placement, `left` of its size in a site drawn at `scale`, as an instance's matrix. */
function writeMatrix(
  { array }: InstancedMesh['instanceMatrix'],
  index: number,
  { elements }: Matrix4,
  { x, y, z }: Vector3,
  scale: number,
  left: number,
) {
  const at = index * 16;
  for (let element = 0; element < 11; element++) array[at + element] = elements[element]! * scale * left;
  array[at + 12] = elements[12]! * scale + x;
  array[at + 13] = elements[13]! * scale + y;
  array[at + 14] = elements[14]! * scale + z;
  array[at + 15] = 1;
}

const color = new Color();

/** Writes every prop into the layer it is drawn with now. */
export function fillLayers({ sites }: CrowdPlan, meshes: readonly (InstancedMesh | null)[]) {
  for (const mesh of meshes) if (mesh) mesh.count = 0;
  for (const { position, zoom, distance, level, levels } of sites) {
    const scale = zoom ? zoomFactor(distance, BUILDING_FACTOR) : 1;
    const paleness = PALEST * MathUtils.smoothstep(distance, ...PALING);
    for (const placed of levels[level] ?? []) {
      const left = placed.seen ? presence(placed.seen, distance) : 1;
      if (left === 0) continue;
      const mesh = meshes[placed.layer]!;
      writeMatrix(mesh.instanceMatrix, mesh.count, placed.matrix, position, scale, left);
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
    for (const written of [mesh.instanceMatrix, mesh.instanceColor!]) {
      written.clearUpdateRanges();
      written.addUpdateRange(0, mesh.count * written.itemSize);
      written.needsUpdate = true;
    }
  }
}
