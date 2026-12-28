import { describe, expect, it } from 'vitest';
import { NATIONS } from '@republica/game-engine';
import { WORLD_BOUNDS, countryAt, tappedCountry } from '../../../components/country-map/atlas/atlas.js';
import { ATLAS } from '../../../components/country-map/atlas/atlasShapes.js';
import { project } from '../../../components/country-map/map/geography.js';
import { clampView } from '../../../components/country-map/map/useMapViewport.js';

const at = (lon: number, lat: number) => countryAt(ATLAS, project(lon, lat))?.id;

describe('atlas of the world', () => {
  it('finds the country of a place, also inside another one, and nothing at sea', () => {
    expect(at(2.3, 47)).toBe('fr');
    expect(at(28.2, -29.5)).toBe('ls');
    expect(at(24, -29)).toBe('za');
    expect(at(138, 36)).toBe('jp');
    expect(at(-58.9, -51.8)).toBe('ar');
    expect(at(-30, 30)).toBeUndefined();
  });

  it('draws nearly every country of the game', () => {
    const missing = NATIONS.filter(({ id }) => !ATLAS.paths.has(id));
    expect(missing.map(({ id }) => id)).toEqual(['bb']);
  });

  it('leaves the ground the player walks on to the game, unless they look at the whole world', () => {
    const chile = project(-71, -35);
    expect(tappedCountry(ATLAS, chile, { isFar: false, hasCell: true })).toBeNull();
    expect(tappedCountry(ATLAS, chile, { isFar: true, hasCell: true })).toBe('cl');
    expect(tappedCountry(ATLAS, project(2.3, 47), { isFar: false, hasCell: false })).toBe('fr');
  });
});

describe('flat map view', () => {
  const frame = { width: 400, height: 830 };

  it.each([16 / 9, 9 / 19.5])('zooms out to the whole world on a screen of shape %f', (aspect) => {
    const { x, y, w, h } = clampView({ x: 0, y: 0, w: 1e6, h: 1e6 }, { ...frame, aspect });
    expect(Math.max(w, h * aspect)).toBeGreaterThanOrEqual(WORLD_BOUNDS.width - 1);
    expect(Math.max(h, w / aspect)).toBeGreaterThanOrEqual(WORLD_BOUNDS.height - 1);
    expect(x + w / 2).toBeCloseTo(WORLD_BOUNDS.x + WORLD_BOUNDS.width / 2);
    expect(y + h / 2).toBeCloseTo(WORLD_BOUNDS.y + WORLD_BOUNDS.height / 2);
  });

  it('leaves the home view as it is', () => {
    const home = { x: 0, y: 0, w: 400, h: 830 };
    expect(clampView(home, { ...frame, aspect: 16 / 9 })).toEqual(home);
    expect(clampView(home, { ...frame, aspect: 9 / 19.5 })).toEqual(home);
  });
});
