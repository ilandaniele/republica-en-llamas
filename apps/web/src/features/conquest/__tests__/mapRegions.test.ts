import { describe, expect, it } from 'vitest';
import { CAPITAL, CONQUEST_PROVINCE_IDS } from '@republica/game-engine';
import { MAP_PROVINCES } from '../../../components/country-map/palette.js';
import { parseRings, pointInRing } from '../../../components/country-map/map/rings.js';
import { provinceRegion, ruralSpots } from '../../../components/country-map/map3d/regions.js';

describe('regional buildings', () => {
  it('gives each part of the country its own building tradition', () => {
    expect(provinceRegion('66')).toBe('northwest');
    expect(provinceRegion('46')).toBe('northwest');
    expect(provinceRegion('54')).toBe('northeast');
    expect(provinceRegion('34')).toBe('northeast');
    expect(provinceRegion('06')).toBe('pampa');
    expect(provinceRegion('42')).toBe('pampa');
    expect(provinceRegion('14')).toBe('pampa');
    expect(provinceRegion('58')).toBe('patagonia');
    expect(provinceRegion('94')).toBe('patagonia');
  });

  it('scatters homesteads inside their own province, none in the capital city', () => {
    expect(ruralSpots(CAPITAL)).toEqual([]);
    const all = CONQUEST_PROVINCE_IDS.flatMap((id) => {
      const rings = parseRings(MAP_PROVINCES.get(id)!.d);
      const spots = ruralSpots(id);
      for (const { point } of spots)
        expect(
          rings.some((ring) => pointInRing(point, ring)),
          id,
        ).toBe(true);
      return spots;
    });
    expect(all.length).toBeGreaterThan(60);
    expect(all.length).toBeLessThan(250);
  });
});
