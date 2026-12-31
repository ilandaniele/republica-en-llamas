import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  Matrix4,
  MeshStandardMaterial,
  Vector3,
} from 'three';
import type { BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { MapModelName, MapModels } from './models.js';

export type FarShape = 'box' | 'blob' | 'cone' | 'mark';
/** Stands for a whole town on the widest views. */
export const MARK = 'mark';
/** What a crowd can place: a model, or a plain mark that never needs one. */
export type CrowdModel = MapModelName | typeof MARK;

/** Three uneven lumps of leaves, so a wood keeps a broken outline from afar. */
function canopy(): BufferGeometry {
  const lumps = [
    [0.34, -0.17, 0.62, -0.1],
    [0.3, 0.2, 0.5, -0.16],
    [0.32, 0.03, 0.55, 0.22],
  ] as const;
  return mergeGeometries(
    lumps.map(([radius, x, y, z], turn) =>
      new IcosahedronGeometry(radius, 0)
        .rotateY(turn * 2)
        .scale(1, 1.25, 1)
        .translate(x, y, z),
    ),
  );
}

/** Shapes one unit wide and tall, standing on the ground, that replace models too far away to tell apart. */
export const FAR_GEOMETRY: Record<FarShape, BufferGeometry> = {
  box: new BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
  blob: canopy(),
  mark: new CylinderGeometry(0.5, 0.5, 1, 20),
  cone: new ConeGeometry(0.42, 1, 7, 1, true).translate(0, 0.5, 0),
};
FAR_GEOMETRY.mark.computeBoundingBox();
export const FAR_MATERIAL = new MeshStandardMaterial({ roughness: 0.95, flatShading: true });

export interface FarModel {
  shape: FarShape;
  /** Stretches the unit shape over the model. */
  fit: Matrix4;
  color: Color;
}

const TREES: Partial<Record<MapModelName, 'blob' | 'cone'>> = { firs: 'cone', grove: 'blob' };
/** Width, height and colour of each shape while the models load, or if they never do. */
const PLAIN: Record<Exclude<FarShape, typeof MARK>, readonly [number, number, string]> = {
  box: [0.075, 0.09, '#c08a6c'],
  blob: [0.13, 0.16, '#2c5a2c'],
  cone: [0.13, 0.24, '#1f4a35'],
};
const PLAIN_TALL: Partial<Record<MapModelName, number>> = {
  tower: 0.14,
  tower_brick: 0.13,
  tower_slab: 0.12,
  skyscraper: 0.2,
  apartment: 0.09,
  street: 0.002,
  plaza: 0.01,
};

/** Roofs a town is known by from above; the average of a whole lot would turn them into mud. */
const ROOFS: Partial<Record<MapModelName, string>> = {
  house: '#bd5f41',
  chalet: '#a9503a',
  adobe_block: '#c98a5c',
  timber_block: '#9d5a3c',
  cabin_block: '#6f7f86',
};
/** Low houses leave more of their lot to gardens. */
const HOUSE_GIRTH = 0.55;
/** Models of buildings include some garden, which their box leaves out; roads fill their tile. */
const BUILDING_GIRTH = 0.8;
const FULL_TILE: ReadonlySet<CrowdModel> = new Set([
  'street',
  'plaza',
  'plaza_round',
  'plaza_dry',
  'park',
  'quinta',
]);
/** Windows, trim and leaves catch light on a real model; a plain shape needs it added. */
const FAR_LIGHT: Record<Exclude<FarShape, typeof MARK>, number> = { box: 1.1, blob: 0.95, cone: 1.2 };

/** From afar and above a building is its roof: the higher and flatter a face, the more it counts. */
function colorFromAbove(geometry: BufferGeometry, light: number): Color {
  const { color, normal, position } = geometry.attributes;
  const { min, max } = geometry.boundingBox!;
  const sum = new Color(0, 0, 0);
  let total = 0;
  for (let i = 0; i < color!.count; i++) {
    const height = (position!.getY(i) - min.y) / (max.y - min.y);
    const weight = 0.02 + Math.max(0, normal!.getY(i)) * height ** 2;
    sum.r += color!.getX(i) * weight;
    sum.g += color!.getY(i) * weight;
    sum.b += color!.getZ(i) * weight;
    total += weight;
  }
  return sum.multiplyScalar(light / total);
}

/** The simple stand-in for a model: its size and average colour on a shape of a few triangles. */
export function farModel(name: CrowdModel, models: MapModels | null): FarModel {
  if (name === MARK) return { shape: MARK, fit: new Matrix4(), color: new Color('#ffffff') };
  const shape = TREES[name] ?? 'box';
  if (!models) {
    const [width, height, color] = PLAIN[shape];
    return {
      shape,
      fit: new Matrix4().makeScale(width, PLAIN_TALL[name] ?? height, width),
      color: new Color(color),
    };
  }
  const geometry = models.geometry[name];
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const size = max.clone().sub(min);
  const roof = ROOFS[name];
  const girth = roof ? HOUSE_GIRTH : shape === 'box' && !FULL_TILE.has(name) ? BUILDING_GIRTH : 1;
  const centre = new Vector3((min.x + max.x) / 2, min.y, (min.z + max.z) / 2);
  return {
    shape,
    fit: new Matrix4().makeScale(size.x * girth, size.y, size.z * girth).setPosition(centre),
    color: roof ? new Color(roof) : colorFromAbove(geometry, FAR_LIGHT[shape]),
  };
}
