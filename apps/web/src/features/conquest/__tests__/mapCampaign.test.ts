import { describe, expect, it } from 'vitest';
import { CAPITAL, CONQUEST_PROVINCE_IDS } from '@republica/game-engine';
import { LAND_ARGENTINA, LAND_NEIGHBOUR, getTerrain, landAt } from '../map/terrain.js';
import type { ConquestProvince } from '@republica/game-engine';
import {
  MAX_TREES,
  TURMOIL_UNREST,
  cityPoint,
  harborSpots,
  landmarkSpots,
  argentineCitySpots,
  neighbourCitySpots,
  inTurmoil,
  roadPaths,
  treeDensity,
  treeSpots,
} from '../map3d/campaign.js';

describe('3D campaign map layers', () => {
  it('places every provincial capital town on land', () => {
    const terrain = getTerrain();
    for (const id of CONQUEST_PROVINCE_IDS.filter((province) => province !== CAPITAL)) {
      const [x, y] = cityPoint(id);
      expect(landAt(terrain, x, y), id).toBeGreaterThan(0);
    }
  });

  it('links neighbouring capitals by land only', () => {
    const roads = roadPaths();
    expect(roads.length).toBeGreaterThan(20);
    for (const road of roads) expect(road.every((point) => point.y > 0)).toBe(true);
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
  });

  it('burns provinces held by irregular forces or near revolt', () => {
    const calm = { force: 'state', unrest: TURMOIL_UNREST - 1 } as ConquestProvince;
    expect(inTurmoil(calm)).toBe(false);
    expect(inTurmoil({ ...calm, unrest: TURMOIL_UNREST })).toBe(true);
    expect(inTurmoil({ ...calm, force: 'rebels' })).toBe(true);
    expect(inTurmoil({ ...calm, force: 'foreign' })).toBe(true);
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
    for (const { point } of cities) expect(landAt(terrain, ...point)).toBe(LAND_NEIGHBOUR);
  });

  it('places the big non-capital Argentine cities on Argentine land', () => {
    const terrain = getTerrain();
    for (const { point } of argentineCitySpots()) expect(landAt(terrain, ...point)).toBe(LAND_ARGENTINA);
  });
});
