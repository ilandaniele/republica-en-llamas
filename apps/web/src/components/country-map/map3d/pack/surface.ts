import { BufferAttribute, BufferGeometry } from 'three';
import { openBox, packBox } from './box.js';
import { packColumn, unpackColumn } from './columns.js';

/** Where every corner of the land fits, in world units: the 65536 steps of a column cover it. */
const LOWEST = { x: -12, y: -0.5, z: -30 };
const REACH = { x: 24, y: 2, z: 42 };
const STEPS = 65535;
const AXES = ['x', 'y', 'z'] as const;
type Triple = [a: number, b: number, c: number];
type Group = BufferGeometry['groups'][number];

const toStep = (value: number, axis: 'x' | 'y' | 'z') => {
  const step = Math.round(((value - LOWEST[axis]) / REACH[axis]) * STEPS);
  if (step < 0 || step > STEPS) throw new Error(`The land leaves its limits at ${axis} = ${value}`);
  return step;
};
const toDirection = (value: number) => Math.round(value * 127) + 127;

/** Starts each triangle at its lowest corner and sorts them, which changes nothing on the screen. */
function tidy(index: ArrayLike<number>, { start, count }: Group): Triple[] {
  const triangles: Triple[] = [];
  for (let at = start; at < start + count; at += 3) {
    const [a, b, c] = [index[at]!, index[at + 1]!, index[at + 2]!];
    const lowest = Math.min(a, b, c);
    triangles.push(lowest === a ? [a, b, c] : lowest === b ? [b, c, a] : [c, a, b]);
  }
  return triangles.sort((one, other) => one[0] - other[0] || one[1] - other[1]);
}

/** A piece of land in few bytes: its place to the nearest millimetre of the table and its shape untouched. */
export function packSurface(geometry: BufferGeometry): Uint8Array {
  const { position, normal } = geometry.attributes;
  const vertices = Array.from({ length: position!.count }, (_, at) => at);
  const triangles = geometry.groups.flatMap((group) => tidy(geometry.index!.array, group));
  const files = new Map<string, Uint8Array>();
  AXES.forEach((axis, component) => {
    files.set(axis, packColumn(vertices.map((at) => toStep(position!.getComponent(at, component), axis))));
    files.set(`n${axis}`, packColumn(vertices.map((at) => toDirection(normal!.getComponent(at, component)))));
  });
  files.set('first', packColumn(triangles.map(([a]) => a)));
  files.set('second', packColumn(triangles.map(([, b]) => b)));
  files.set('third', packColumn(triangles.map(([, , c]) => c)));
  files.set('groups', new TextEncoder().encode(JSON.stringify(geometry.groups)));
  return packBox(files);
}

export function unpackSurface(bytes: Uint8Array): BufferGeometry {
  const files = openBox(bytes.slice().buffer);
  const column = (name: string) => unpackColumn(files.get(name)!);
  const corners = [column('first'), column('second'), column('third')];
  const index = new Uint16Array(corners[0]!.length * 3);
  corners.forEach((corner, offset) => corner.forEach((vertex, at) => (index[at * 3 + offset] = vertex)));
  const steps = AXES.map(column);
  const directions = AXES.map((axis) => column(`n${axis}`));
  const count = steps[0]!.length;
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  AXES.forEach((axis, component) => {
    for (let at = 0; at < count; at++) {
      position[at * 3 + component] = LOWEST[axis] + (steps[component]![at]! / STEPS) * REACH[axis];
      normal[at * 3 + component] = (directions[component]![at]! - 127) / 127;
    }
  });
  for (let at = 0; at < count; at++) {
    uv[at * 2] = position[at * 3]!;
    uv[at * 2 + 1] = -position[at * 3 + 2]!;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normal, 3));
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
  geometry.setIndex(new BufferAttribute(index, 1));
  const groups = JSON.parse(new TextDecoder().decode(files.get('groups'))) as Group[];
  for (const { start, count: length, materialIndex } of groups)
    geometry.addGroup(start, length, materialIndex);
  return geometry;
}
