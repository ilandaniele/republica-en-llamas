import { describe, expect, it } from 'vitest';
import {
  GEO_LABELS,
  NEIGHBOURS,
  RIVERS,
  project,
  unproject,
} from '../../../components/country-map/map/geography.js';
import {
  LAND_ARGENTINA,
  LAND_NEIGHBOUR,
  TERRAIN_BOUNDS,
  getTerrain,
  landAt,
  sampleElevation,
} from '../../../components/country-map/map/terrain.js';
import { biomeColor, reliefPixels, seaPixels } from '../../../components/country-map/map/terrainImages.js';
import { tropical, tropicalHumidity } from '../../../components/country-map/map/tropics.js';
import { CAPITAL_INSET, MAP_PROVINCES } from '../../../components/country-map/palette.js';

const cellAt = (lon: number, lat: number) => {
  const terrain = getTerrain();
  const [x, y] = project(lon, lat);
  const col = Math.floor((x - TERRAIN_BOUNDS.x) / 2);
  const row = Math.floor((y - TERRAIN_BOUNDS.y) / 2);
  return { terrain, i: row * terrain.cols + col, x, y };
};

describe('conquest map terrain', () => {
  it('uses the same projection as the province paths', () => {
    const [lon, lat] = unproject(...project(-58.4, -34.6));
    expect(lon).toBeCloseTo(-58.4, 6);
    expect(lat).toBeCloseTo(-34.6, 6);
    const caba = MAP_PROVINCES.get('02')!;
    const [x, y] = project(-58.44, -34.61);
    expect(Math.hypot(x - caba.cx, y - caba.cy)).toBeLessThan(4);
  });

  it('draws the callout of Buenos Aires on the river, clear of both shores', () => {
    const { cx, cy, r } = CAPITAL_INSET;
    for (let angle = 0; angle < Math.PI * 2; angle += 0.2) {
      const edge = [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r] as const;
      expect(landAt(getTerrain(), ...edge), `edge at ${edge.join(', ')}`).toBe(0);
    }
  });

  const heightAt = (lon: number, lat: number) => sampleElevation(getTerrain(), ...project(lon, lat));

  it('raises the Andes and keeps the Pampa flat', () => {
    expect(heightAt(-70.0, -32.65)).toBeGreaterThan(4500);
    expect(heightAt(-66.5, -24)).toBeGreaterThan(3000);
    expect(heightAt(-61, -35)).toBeLessThan(250);
    expect(heightAt(-60, -27)).toBeLessThan(250);
  });

  it('rasterises Argentina, its neighbours and the sea', () => {
    expect(cellAt(-63, -35).terrain.land[cellAt(-63, -35).i]).toBe(LAND_ARGENTINA);
    expect(cellAt(-71, -30).terrain.land[cellAt(-71, -30).i]).toBe(LAND_NEIGHBOUR);
    expect(cellAt(-56, -32.5).terrain.land[cellAt(-56, -32.5).i]).toBe(LAND_NEIGHBOUR);
    const sea = cellAt(-55, -45);
    expect(sea.terrain.land[sea.i]).toBe(0);
    expect(sea.terrain.coast[sea.i]).toBeGreaterThan(40);
    expect(sampleElevation(sea.terrain, sea.x, sea.y)).toBe(0);
  });

  it('shades only land and fades the sea from coast to deep water', () => {
    const terrain = getTerrain();
    const relief = reliefPixels(terrain);
    const sea = seaPixels(terrain);
    const open = cellAt(-50, -48).i;
    expect(relief[open * 4 + 3]).toBe(0);
    expect(sea[open * 4 + 3]).toBe(255);
    const peak = cellAt(-70.1, -32.6).i;
    expect(relief[peak * 4 + 3]).toBeGreaterThan(0);
  });

  it('tints the land by region: green north-east forest and Pampa, dry Cuyo, pale Patagonian steppe', () => {
    const greenness = ([r, g]: readonly number[]) => g! - r!;
    const misiones = biomeColor(-54.5, -27, 300);
    const pampa = biomeColor(-60, -35, 50);
    const cuyo = biomeColor(-68, -32, 900);
    const patagonia = biomeColor(-68, -45, 500);
    expect(greenness(misiones)).toBeGreaterThan(greenness(pampa));
    expect(greenness(pampa)).toBeGreaterThan(0);
    expect(greenness(cuyo)).toBeLessThan(0);
    expect(patagonia[0]).toBeGreaterThan(pampa[0]);
  });

  it('traces neighbours and rivers inside the terrain raster', () => {
    for (const ring of [...NEIGHBOURS, ...RIVERS.map((river) => river.points)]) {
      for (const [x, y] of ring) {
        expect(x).toBeGreaterThanOrEqual(TERRAIN_BOUNDS.x);
        expect(x).toBeLessThanOrEqual(TERRAIN_BOUNDS.x + TERRAIN_BOUNDS.width);
        expect(y).toBeGreaterThanOrEqual(TERRAIN_BOUNDS.y);
        expect(y).toBeLessThanOrEqual(TERRAIN_BOUNDS.y + TERRAIN_BOUNDS.height);
      }
    }
  });

  it('leaves no gap of sea along the land border of Argentina', () => {
    const terrain = getTerrain();
    const inland: [number, number][] = [
      [-70.0, -33],
      [-71.7, -40],
      [-72.0, -47],
      [-65.0, -22.1],
      [-62.3, -22.3],
      [-57.6, -30.2],
      [-53.8, -26.7],
    ];
    for (const [lon, lat] of inland) {
      const [x, y] = project(lon, lat);
      for (let dx = -12; dx <= 12; dx += 2)
        expect(landAt(terrain, x + dx, y), `${lon},${lat}`).toBeGreaterThan(0);
    }
  });

  it('names every South American country on its own land', () => {
    const terrain = getTerrain();
    const countries = GEO_LABELS.filter(({ kind, regional }) => kind === 'country' && !regional);
    expect(countries).toHaveLength(12);
    for (const { key, at } of countries) {
      expect(landAt(terrain, ...at), key).toBe(LAND_NEIGHBOUR);
    }
  });

  it('keeps the tropics out of Argentina, with a wet Amazon and a dry Peruvian coast', () => {
    expect(tropical(-30)).toBe(0);
    expect(tropical(-5)).toBe(1);
    expect(tropicalHumidity(-62, -4)).toBeGreaterThan(0.7);
    expect(tropicalHumidity(-79.5, -7)).toBeLessThan(0.4);
  });
});
