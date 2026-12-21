import { describe, expect, it } from 'vitest';
import { elevationAt } from '../map/elevation.js';
import { NEIGHBOURS, RIVERS, project, unproject } from '../map/geography.js';
import { LAND_ARGENTINA, LAND_NEIGHBOUR, getTerrain, sampleElevation } from '../map/terrain.js';
import { biomeColor, reliefPixels, seaPixels } from '../map/terrainImages.js';
import { MAP_PROVINCES } from '../palette.js';

const cellAt = (lon: number, lat: number) => {
  const terrain = getTerrain();
  const [x, y] = project(lon, lat);
  const col = Math.floor((x + 280) / 2);
  const row = Math.floor((y + 130) / 2);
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

  it('raises the Andes and keeps the Pampa flat', () => {
    expect(elevationAt(-70.0, -32.65)).toBeGreaterThan(5000);
    expect(elevationAt(-66.5, -24)).toBeGreaterThan(3000);
    expect(elevationAt(-61, -35)).toBeLessThan(250);
    expect(elevationAt(-60, -27)).toBeLessThan(250);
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
        expect(x).toBeGreaterThanOrEqual(-280);
        expect(x).toBeLessThanOrEqual(680);
        expect(y).toBeGreaterThanOrEqual(-130);
        expect(y).toBeLessThanOrEqual(900);
      }
    }
  });
});
