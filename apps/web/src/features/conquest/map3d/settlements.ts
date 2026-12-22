import { Color, Vector3 } from 'three';
import { CAPITAL } from '@republica/game-engine';
import { argentineCitySpots, cityAnchor } from './campaign.js';
import type { CitySpot } from './campaign.js';
import type { CrowdProp, CrowdSite } from './crowdPlan.js';
import type { MapModelName } from './models.js';
import { placed } from './placement.js';
import { RURAL_HOME, TOWN_HOME, provinceRegion, regionOfPoint, ruralSpots } from './regions.js';
import type { Region } from './regions.js';
import { townHouses, townLayout } from './townLayout.js';
import type { BuildingKind } from './townLayout.js';

/** From here on a building is a few pixels wide and its simple version looks the same. */
export const TOWN_NEAR = 8;

/** Provinces heavier than this grow a tall centre: one tower per step above it. */
const TOWER_FROM = 0.3;
const TOWER_STEP = 0.1;
/** Clears the coarser province surface so walls never sink into it. */
const TOWN_LIFT = 0.03;
const MIN_BUILDINGS = 3;
const MAX_BUILDINGS = 22;
const TOWERS_AT_FULL_SIZE = 5;
/** Same reduced scale as the woods around them. */
const HOMESTEAD_SCALE = 0.55;

/** Facade colours multiplied into the light model colours so no two neighbouring buildings match. */
const FACADES = ['#ffffff', '#f3e6cf', '#e9c7a8', '#d9e4ec', '#e7dccb', '#cfd3d6', '#f0d6c8'].map(
  (hex) => new Color(hex),
);

function buildings(count: number, towers: number, region: Region): CrowdProp[] {
  const models: Record<BuildingKind, MapModelName> = {
    tall: 'tower',
    apartments: 'apartment',
    houses: 'house',
    regional: TOWN_HOME[region],
  };
  return townLayout(count, towers).map(({ kind, matrix }, index) => ({
    model: models[kind],
    matrix,
    tint: FACADES[(index * 5) % FACADES.length]!,
  }));
}

/** Where a provincial capital stands. */
export const townBase = (id: string) => cityAnchor(id).add(new Vector3(0, TOWN_LIFT, 0));

/** The provincial capital: houses grow with the province's weight, around the keep that flies its banner. */
function townSite(id: string, size: number): CrowdSite {
  const towers = Math.max(0, Math.round((size - TOWER_FROM) / TOWER_STEP));
  const keep: CrowdProp = { model: 'keep', matrix: placed([0, 0, 0]) };
  return {
    position: townBase(id),
    zoom: true,
    props: [...buildings(townHouses(size), towers, provinceRegion(id)), keep],
  };
}

export function citySite({ position, point, size }: CitySpot): CrowdSite {
  const count = Math.round(MIN_BUILDINGS + Math.sqrt(size) * (MAX_BUILDINGS - MIN_BUILDINGS));
  const towers = Math.round(size * TOWERS_AT_FULL_SIZE);
  return { position, zoom: true, props: buildings(count, towers, regionOfPoint(point)) };
}

/** The estancias, ranchos, timber houses or cabins scattered over a province. */
function homesteadSites(id: string): CrowdSite[] {
  const model = RURAL_HOME[provinceRegion(id)];
  return ruralSpots(id).map(({ position, turn }) => ({
    position,
    zoom: false,
    props: [{ model, matrix: placed([0, 0, 0], turn, HOMESTEAD_SCALE) }],
  }));
}

/** Everything built in a province: its capital, its other cities and its countryside. */
export function provinceSites(id: string, size: number): CrowdSite[] {
  if (id === CAPITAL) return [];
  return [townSite(id, size), ...argentineCitySpots(id).map(citySite), ...homesteadSites(id)];
}
