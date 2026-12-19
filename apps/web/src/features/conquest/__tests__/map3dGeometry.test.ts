import { describe, expect, it } from 'vitest';
import { createConquestGame } from '@republica/game-engine';
import { MAP_PROVINCES } from '../palette.js';
import { parseRings, provinceGeometry, provinceHeights, toWorld } from '../map3d/geometry.js';

describe('3D map geometry', () => {
  it('splits SVG paths into rings, one per island', () => {
    expect(parseRings('M0 0L10 0L10 10Z M20 20L30 20L30 30Z')).toEqual([
      [
        [0, 0],
        [10, 0],
        [10, 10],
      ],
      [
        [20, 20],
        [30, 20],
        [30, 30],
      ],
    ]);
    expect(parseRings(MAP_PROVINCES.get('94')!.d).length).toBeGreaterThan(1);
  });

  it('centers the map on the origin', () => {
    expect(toWorld(200, 415)).toEqual([0, 0]);
  });

  it('extrudes every province upward to its height', () => {
    const geometry = provinceGeometry('14', 0.3);
    geometry.computeBoundingBox();
    expect(geometry.boundingBox!.min.y).toBeCloseTo(0);
    expect(geometry.boundingBox!.max.y).toBeCloseTo(0.3);
    geometry.dispose();
  });

  it('makes the most populated province the tallest', () => {
    const heights = provinceHeights(createConquestGame(1, { playerName: 'Ana', home: '14' }));
    expect(Object.keys(heights)).toHaveLength(24);
    expect(Math.max(...Object.values(heights))).toBe(heights['06']);
    expect(heights['94']).toBeLessThan(heights['14']!);
  });
});
