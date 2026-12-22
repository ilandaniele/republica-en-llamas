import { Matrix4, Quaternion, Vector3 } from 'three';
import type { GroundAt } from './ground.js';

/** Where a copy stands around its group's origin, before the group's own scale. */
export interface Standing {
  at: readonly [x: number, z: number];
  turn: number;
  scale: number;
}

const UP = new Vector3(0, 1, 0);
const tilt = new Quaternion();
const heading = new Quaternion();
const position = new Vector3();
const size = new Vector3();

/** Transform of a prop standing on the map, leaning with the ground when given its normal. */
export function placed(
  at: readonly [number, number, number],
  turn = 0,
  scale = 1,
  normal: Vector3 = UP,
): Matrix4 {
  heading.setFromAxisAngle(UP, turn);
  tilt.setFromUnitVectors(UP, normal).multiply(heading);
  return new Matrix4().compose(position.set(...at), tilt, size.setScalar(scale));
}

/** Transform inside a group, itself scaled over `origin`, that puts a copy's feet on the ground. */
export function standOn(
  ground: GroundAt,
  origin: Vector3,
  groupScale: number,
  { at: [x, z], turn, scale }: Standing,
): Matrix4 {
  const { y, normal } = ground(origin.x + x * groupScale, origin.z + z * groupScale);
  return placed([x, (y - origin.y) / groupScale, z], turn, scale, normal);
}
