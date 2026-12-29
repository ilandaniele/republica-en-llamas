import { BufferAttribute, BufferGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { openBox, packBox } from '../../../components/country-map/map3d/pack/box.js';
import { packColumn, unpackColumn } from '../../../components/country-map/map3d/pack/columns.js';
import { packSurface, unpackSurface } from '../../../components/country-map/map3d/pack/surface.js';
import { provinceGeometry } from '../../../components/country-map/map3d/geometry.js';

/** Half a step of the packed height and widths, in world units. */
const LOST = 0.0004;

const trianglesOf = (geometry: BufferGeometry) =>
  geometry.groups.map(({ start, count }) => {
    const index = [...geometry.index!.array].slice(start, start + count);
    return index
      .flatMap((_, at) => {
        if (at % 3) return [];
        const corners = index.slice(at, at + 3);
        const lowest = corners.indexOf(Math.min(...corners));
        return [[0, 1, 2].map((step) => corners[(lowest + step) % 3]).join()];
      })
      .sort();
  });

const largestGap = (one: ArrayLike<number>, other: ArrayLike<number>) =>
  Array.from(one).reduce((gap, value, at) => Math.max(gap, Math.abs(value - other[at]!)), 0);

describe('map pack', () => {
  it('gives numbers back, jumps between the ends included', () => {
    const values = [0, 65535, 0, 1, 40000, 7, 32768, 65535];
    expect([...unpackColumn(packColumn(values))]).toEqual(values);
  });

  it('gives every file back under its name', () => {
    const files = new Map([
      ['models/casa', new Uint8Array([1, 2, 3])],
      ['tierra', new Uint8Array([])],
      ['ñandú', new Uint8Array([9])],
    ]);
    expect(openBox(packBox(files).slice().buffer)).toEqual(files);
  });

  it('keeps the land where it was, facing the same way', () => {
    const built = provinceGeometry('14');
    const packed = unpackSurface(packSurface(built));
    expect(packed.groups).toEqual(built.groups);
    expect(trianglesOf(packed)).toEqual(trianglesOf(built));
    expect(largestGap(packed.attributes.position!.array, built.attributes.position!.array)).toBeLessThan(
      LOST,
    );
    expect(largestGap(packed.attributes.uv!.array, built.attributes.uv!.array)).toBeLessThan(LOST);
    expect(largestGap(packed.attributes.normal!.array, built.attributes.normal!.array)).toBeLessThan(0.005);
  });

  it('refuses land outside its limits instead of bending it', () => {
    const far = new BufferGeometry();
    far.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 0, 900]), 3));
    far.setAttribute('normal', new BufferAttribute(new Float32Array(9), 3));
    far.setIndex([0, 1, 2]);
    far.addGroup(0, 3, 0);
    expect(() => packSurface(far)).toThrow('leaves its limits');
  });
});
