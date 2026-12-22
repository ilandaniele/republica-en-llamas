import { describe, expect, it } from 'vitest';
import { CAPITAL, CONQUEST_PROVINCE_IDS } from '@republica/game-engine';
import { project } from '../../../components/country-map/map/geography.js';
import {
  LAND_ARGENTINA,
  LAND_NEIGHBOUR,
  getTerrain,
  landAt,
} from '../../../components/country-map/map/terrain.js';
import {
  MAX_TREES,
  cityPoint,
  harborSpots,
  landmarkSpots,
  argentineCitySpots,
  neighbourCitySpots,
  roadPaths,
  treeDensity,
  treeSpots,
} from '../../../components/country-map/map3d/campaign.js';

describe('3D campaign map layers', () => {
  it('places every provincial capital town on land', () => {
    const terrain = getTerrain();
    for (const id of CONQUEST_PROVINCE_IDS.filter((province) => province !== CAPITAL)) {
      const [x, y] = cityPoint(id);
      expect(landAt(terrain, x, y), id).toBeGreaterThan(0);
    }
  });

  it('links neighbouring capitals by land only', () => {
    const terrain = getTerrain();
    const roads = roadPaths();
    expect(roads.length).toBeGreaterThan(20);
    for (const [from, to] of roads) {
      const middle = [(from![0] + to![0]) / 2, (from![1] + to![1]) / 2] as const;
      expect(landAt(terrain, ...middle)).toBeGreaterThan(0);
    }
  });

  it('grows forest in Misiones and the Andean south, not in the Puna or open steppe', () => {
    expect(treeDensity(-54.5, -27, 300)).toBeGreaterThan(0.4);
    expect(treeDensity(-71.7, -41, 900)).toBeGreaterThan(0.5);
    expect(treeDensity(-66.5, -23.5, 3800)).toBe(0);
    expect(treeDensity(-68, -46, 500)).toBe(0);
  });

  it('spreads trees across the whole map within the instance cap', () => {
    const spots = treeSpots();
    expect(spots.length).toBeLessThanOrEqual(MAX_TREES);
    const southern = spots.filter(([, y]) => y > 500).length;
    expect(southern).toBeGreaterThan(50);
    const amazon = spots.filter(([, y]) => y < project(0, -10)[1]).length;
    expect(amazon).toBeGreaterThan(50);
  });

  it('moors a ship at sea off every Atlantic port', () => {
    const spots = harborSpots();
    expect(spots).toHaveLength(7);
    for (const { position } of spots) expect(position.y).toBe(0);
    expect(spots.filter(({ quay }) => quay).length).toBeGreaterThanOrEqual(3);
  });

  it('stands every rural landmark on land', () => {
    const spots = landmarkSpots();
    expect(spots.length).toBeGreaterThan(10);
    const terrain = getTerrain();
    for (const { point } of spots) expect(landAt(terrain, ...point)).toBeGreaterThan(0);
  });
  it('places neighbouring cities on neighbouring land, not in Argentina or the sea', () => {
    const terrain = getTerrain();
    const cities = neighbourCitySpots();
    expect(cities.length).toBeGreaterThan(20);
    for (const { name, point } of cities) expect(landAt(terrain, ...point), name).toBe(LAND_NEIGHBOUR);
  });

  it('marks the capital of each of the other twelve countries', () => {
    const capitals = neighbourCitySpots().filter(({ capital }) => capital);
    expect(capitals.map(({ name }) => name)).toEqual(
      expect.arrayContaining([
        'Santiago',
        'Montevideo',
        'Asunción',
        'Brasilia',
        'Lima',
        'Quito',
        'Bogotá',
        'Caracas',
      ]),
    );
    expect(capitals.length).toBeGreaterThanOrEqual(12);
  });

  it('places the big non-capital Argentine cities on Argentine land', () => {
    const terrain = getTerrain();
    for (const { point } of argentineCitySpots()) expect(landAt(terrain, ...point)).toBe(LAND_ARGENTINA);
  });
});
