import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { createConquestGame } from '@republica/game-engine';
import { MAP_PROVINCES } from '../../../components/country-map/palette.js';
import { signedArea } from '../../../components/country-map/map/rings.js';
import { provinceHeights } from '../../../components/country-map/map3d/anchors.js';
import {
  WORLD_SCALE,
  parseRings,
  provinceGeometry,
  toWorld,
} from '../../../components/country-map/map3d/geometry.js';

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
    // The ground, the cliffs by the sea and the mountainsides it shares with its neighbours.
    expect(geometry.groups.map(({ materialIndex }) => materialIndex)).toEqual([0, 1, 0]);
    geometry.dispose();
  });

  it('covers each province exactly once, without holes or triangles over its neighbours', () => {
    for (const [id, { d }] of MAP_PROVINCES) {
      const geometry = provinceGeometry(id);
      const { position } = geometry.attributes;
      const top = geometry.groups[0]!.count;
      let covered = 0;
      for (let i = 0; i < top; i += 3) {
        const [a, b, c] = [0, 1, 2].map((corner) =>
          new Vector3().fromBufferAttribute(position!, geometry.index!.getX(i + corner)).setY(0),
        );
        covered += b!.sub(a!).cross(c!.sub(a!)).length() / 2;
      }
      const area = parseRings(d).reduce((sum, ring) => sum + Math.abs(signedArea(ring)), 0);
      expect(covered / (area * WORLD_SCALE ** 2), id).toBeCloseTo(1, 1);
      geometry.dispose();
    }
  });

  it('stands troops on the ground: the Andes provinces sit higher than the Pampa', () => {
    const heights = provinceHeights(createConquestGame(1, { playerName: 'Ana', home: '14' }));
    expect(Object.keys(heights)).toHaveLength(24);
    expect(heights['38']).toBeGreaterThan(heights['06']!);
    expect(heights['50']).toBeGreaterThan(heights['82']!);
    expect(Math.min(...Object.values(heights))).toBeGreaterThan(0);
  });
});
