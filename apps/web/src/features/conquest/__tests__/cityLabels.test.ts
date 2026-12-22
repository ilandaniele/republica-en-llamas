import { describe, expect, it } from 'vitest';
import { visibleCities } from '../../../components/country-map/map/cityLabels.js';

const names = (k: number) => visibleCities(k).map((city) => city.name);

describe('city names on the 2D map', () => {
  it('shows more cities when zooming in, down to small towns', () => {
    expect(names(1).length).toBeGreaterThan(10);
    expect(names(0.5).length).toBeGreaterThan(names(1).length);
    expect(names(1 / 7)).toEqual(expect.arrayContaining(['Rosario', 'Bahía Blanca', 'Tandil', 'Tartagal']));
  });

  it('gives provincial capitals priority over other cities', () => {
    expect(names(1)).toContain('Rawson');
    expect(names(1)).not.toContain('Trelew');
  });
});
