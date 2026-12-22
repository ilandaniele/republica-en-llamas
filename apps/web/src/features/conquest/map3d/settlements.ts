import { Color, Matrix4, Vector3 } from 'three';
import { CAPITAL } from '@republica/game-engine';
import { argentineCitySpots, cityAnchor } from './campaign.js';
import type { CitySpot } from './campaign.js';
import type { CrowdProp, CrowdSite, Seen } from './crowdPlan.js';
import { MARK } from './farModels.js';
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

/** Homesteads are detail for whoever comes close: from the home view they would only be specks. */
const HOMESTEAD_SEEN: Seen = [11, 17];
/** Distances at which the last building of a town and the one at its centre are gone. */
const OUTSKIRTS_GONE = 20;
const CENTRE_GONE = 42;
/** A building is at its full size this much closer than where it is gone. */
const FULL_SIZE = 0.65;
/** On the widest views a dot takes the place of the last buildings. */
const MARK_SEEN: Seen = [35, 25];
const MARK_RIM = new Color('#101c2b');
const MARK_FILL = { capital: new Color('#f6e7c1'), city: new Color('#cdc6b2') } as const;

/** Towns lose their outskirts first as the camera leaves, and end up as their centre alone. */
function seenFrom(index: number, count: number): Seen {
  const gone = CENTRE_GONE + (OUTSKIRTS_GONE - CENTRE_GONE) * Math.sqrt(index / count);
  return [gone * FULL_SIZE, gone];
}

/** A dot with a dark rim, `width` world units across. */
function mark(kind: keyof typeof MARK_FILL, width: number): CrowdProp[] {
  const disc = (across: number, height: number, tint: Color): CrowdProp => ({
    model: MARK,
    matrix: new Matrix4().makeScale(across, height, across),
    tint,
    seen: MARK_SEEN,
  });
  return [disc(width, 0.12, MARK_RIM), disc(width * 0.62, 0.15, MARK_FILL[kind])];
}
const CAPITAL_MARK = 0.46;
const cityMark = (size: number) => 0.28 + size * 0.1;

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
    seen: seenFrom(index, count),
  }));
}

/** Where a provincial capital stands. */
export const townBase = (id: string) => cityAnchor(id).add(new Vector3(0, TOWN_LIFT, 0));

/** The provincial capital: houses grow with the province's weight, around the keep that flies its banner. */
function townSite(id: string, size: number): CrowdSite {
  const towers = Math.max(0, Math.round((size - TOWER_FROM) / TOWER_STEP));
  const keep: CrowdProp = { model: 'keep', matrix: placed([0, 0, 0]), seen: seenFrom(0, 1) };
  return {
    position: townBase(id),
    zoom: true,
    props: [
      ...buildings(townHouses(size), towers, provinceRegion(id)),
      keep,
      ...mark('capital', CAPITAL_MARK),
    ],
  };
}

export function citySite({ position, point, size, capital }: CitySpot): CrowdSite {
  const count = Math.round(MIN_BUILDINGS + Math.sqrt(size) * (MAX_BUILDINGS - MIN_BUILDINGS));
  const towers = Math.round(size * TOWERS_AT_FULL_SIZE);
  const dot = capital ? mark('capital', CAPITAL_MARK) : mark('city', cityMark(size));
  return { position, zoom: true, props: [...buildings(count, towers, regionOfPoint(point)), ...dot] };
}

/** The estancias, ranchos, timber houses or cabins scattered over a province. */
function homesteadSites(id: string): CrowdSite[] {
  const model = RURAL_HOME[provinceRegion(id)];
  return ruralSpots(id).map(({ position, turn }) => ({
    position,
    zoom: false,
    props: [{ model, matrix: placed([0, 0, 0], turn, HOMESTEAD_SCALE), seen: HOMESTEAD_SEEN }],
  }));
}

/** Everything built in a province: its capital, its other cities and its countryside. */
export function provinceSites(id: string, size: number): CrowdSite[] {
  if (id === CAPITAL) return [];
  return [townSite(id, size), ...argentineCitySpots(id).map(citySite), ...homesteadSites(id)];
}
