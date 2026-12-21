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

  it('drapes every province over the terrain with cliffs below sea level', () => {
    const geometry = provinceGeometry('14');
    geometry.computeBoundingBox();
    expect(geometry.boundingBox!.min.y).toBeCloseTo(-0.08);
    expect(geometry.boundingBox!.max.y).toBeGreaterThan(0.05);
    expect(geometry.groups).toHaveLength(2);
    geometry.dispose();
  });

  it('stands troops on the ground: the Andes provinces sit higher than the Pampa', () => {
    const heights = provinceHeights(createConquestGame(1, { playerName: 'Ana', home: '14' }));
    expect(Object.keys(heights)).toHaveLength(24);
    expect(heights['38']).toBeGreaterThan(heights['06']!);
    expect(heights['50']).toBeGreaterThan(heights['82']!);
    expect(Math.min(...Object.values(heights))).toBeGreaterThan(0);
  });
});
