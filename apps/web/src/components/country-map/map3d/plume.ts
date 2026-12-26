import { InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, Sphere, Vector3 } from 'three';
import type { QUAD_KIND } from './fireMaterial.js';

export type Triple = readonly [number, number, number];

export interface PlumeQuad {
  at: Triple;
  kind: (typeof QUAD_KIND)[keyof typeof QUAD_KIND];
  size: number;
}

const GOLDEN = 0.618034;

/** The quads of a fire or of a cloud of spray, in drawing order, for one draw; it climbs `rise` world units. */
export function plumeGeometry(quads: readonly PlumeQuad[], rise: number): InstancedBufferGeometry {
  const plane = new PlaneGeometry(1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.index = plane.index;
  geometry.setAttribute('position', plane.attributes.position!);
  geometry.setAttribute('uv', plane.attributes.uv!);
  const base = new Float32Array(quads.flatMap(({ at }) => at));
  const quad = new Float32Array(
    quads.flatMap(({ kind, size }, index) => [kind, (index * GOLDEN) % 1, size, rise]),
  );
  geometry.setAttribute('aBase', new InstancedBufferAttribute(base, 3));
  geometry.setAttribute('aQuad', new InstancedBufferAttribute(quad, 4));
  geometry.instanceCount = quads.length;
  geometry.boundingSphere = new Sphere(new Vector3(0, rise / 2, 0), rise * 1.4);
  return geometry;
}
