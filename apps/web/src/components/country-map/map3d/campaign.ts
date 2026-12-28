import { Vector3 } from 'three';
import { CAPITAL, CONQUEST_ADJACENCY } from '@republica/game-engine';
import { CAPITAL_CITIES, cityPoint } from '../map/capitals.js';
import { smoothstep } from '../map/elevation.js';
import { project, unproject } from '../map/geography.js';
import type { Point, Ring } from '../map/rings.js';
import { TERRAIN_BOUNDS, getTerrain, landAt, sampleElevation } from '../map/terrain.js';
import { tropical, tropicalHumidity } from '../map/tropics.js';
import { ARGENTINE_CITIES, NEIGHBOUR_CITIES } from './cityData.js';
import type { CityData } from './cityData.js';
import { groundAt, nearestGround } from './ground.js';
import { toWorld } from './world.js';

export { cityPoint };

/** World position of a map point, on the ground as it is drawn. */
export function onGround(point: Point): Vector3 {
  const [x, z] = toWorld(...point);
  return new Vector3(x, groundAt(x, z).y, z);
}

/** Dry land every town needs around its main square, in map units. */
const TOWN_ROOM = 4;

/** World position of the capital city, on the ground of its province before any lift. */
export function cityAnchor(id: string): Vector3 {
  const point = cityPoint(id);
  return onGround(id === CAPITAL ? point : nearestGround(point, TOWN_ROOM, (province) => province === id));
}

function overLand(from: Point, to: Point): boolean {
  const terrain = getTerrain();
  const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 3);
  for (let step = 0; step <= steps; step++) {
    const t = step / steps;
    if (!landAt(terrain, from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t)) return false;
  }
  return true;
}

/** One road per pair of neighbouring provinces, capital to capital over land. */
export function roadPaths(): Ring[] {
  const roads: Ring[] = [];
  for (const [id, neighbours] of Object.entries(CONQUEST_ADJACENCY)) {
    for (const other of neighbours) {
      if (other <= id || id === CAPITAL || other === CAPITAL) continue;
      if (!CAPITAL_CITIES[id] || !CAPITAL_CITIES[other]) continue;
      const from = cityPoint(id);
      const to = cityPoint(other);
      if (overLand(from, to)) roads.push([from, to]);
    }
  }
  return roads;
}

/** Chance of a tree per lattice cell: thick Chaco, Yungas and Misiones forest, Andean-Patagonian woods, Pampa groves. */
export function treeDensity(lon: number, lat: number, elevation: number): number {
  if (elevation > 2600) return 0;
  const northEast = smoothstep(-31, -28, lat) * smoothstep(-64, -61, lon);
  const yungas = smoothstep(-28, -26, lat) * smoothstep(-66.5, -65.5, lon) * smoothstep(2200, 900, elevation);
  const tropics = tropical(lat);
  const jungle = tropics && tropics * smoothstep(0.7, 1, tropicalHumidity(lon, lat));
  const subtropical = Math.max(northEast * 0.55, yungas * 0.7) * (1 - tropics);
  const andean = smoothstep(-38, -40, lat) * smoothstep(-70.8, -71.6, lon);
  const pampa = smoothstep(-39, -36, lat) * smoothstep(-31, -33, lat) * smoothstep(-64, -62, lon) * 0.05;
  return Math.min(0.9, Math.max(jungle * 0.55, subtropical, andean * 0.8, pampa));
}

function hash(a: number, b: number): number {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/** North of this map row the woods only fill the background: wider apart, and fewer. */
const BACKGROUND_FROM = -130;
const WOODS = [
  { top: BACKGROUND_FROM, bottom: TERRAIN_BOUNDS.y + TERRAIN_BOUNDS.height, spacing: 3, most: 5200 },
  { top: TERRAIN_BOUNDS.y, bottom: BACKGROUND_FROM, spacing: 12, most: 1300 },
] as const;
export const MAX_TREES = WOODS.reduce((sum, { most }) => sum + most, 0);

/** Deterministic tree spots in SVG units, densest where the biome is forest, thinned evenly to each cap. */
export function treeSpots(): Point[] {
  const terrain = getTerrain();
  return WOODS.flatMap(({ top, bottom, spacing, most }) => {
    const spots: Point[] = [];
    for (let y = top; y < bottom; y += spacing) {
      for (let x = TERRAIN_BOUNDS.x; x < TERRAIN_BOUNDS.x + TERRAIN_BOUNDS.width; x += spacing) {
        const px = x + (hash(x, y) - 0.5) * spacing;
        const py = y + (hash(y, x) - 0.5) * spacing;
        if (!landAt(terrain, px, py)) continue;
        const [lon, lat] = unproject(px, py);
        if (hash(px, py) < treeDensity(lon, lat, sampleElevation(terrain, px, py))) spots.push([px, py]);
      }
    }
    const stride = Math.max(1, spots.length / most);
    return Array.from({ length: Math.min(most, spots.length) }, (_, i) => spots[Math.floor(i * stride)]!);
  });
}

/** Main Atlantic ports (lon, lat): Buenos Aires, Mar del Plata, Bahía Blanca, Madryn, Comodoro, Gallegos, Ushuaia. */
const PORTS: readonly Point[] = [
  [-58.36, -34.42],
  [-57.55, -38.0],
  [-62.27, -38.72],
  [-65.03, -42.77],
  [-67.48, -45.86],
  [-69.2, -51.62],
  [-68.3, -54.8],
];
/**
 * What each region lives on (lon, lat): Pampas windmills and silos, oil in Vaca Muerta, Catriel, Malargüe and the
 * San Jorge gulf, vineyards from Cafayate to San Rafael, and the dams of El Chocón and Yacyretá.
 */
export type LandmarkModel = 'windmill' | 'oil_pump' | 'wind_turbine' | 'silo' | 'vineyard' | 'dam';

const LANDMARKS: readonly { model: LandmarkModel; at: Point }[] = [
  { model: 'windmill', at: [-61.2, -35.2] },
  { model: 'windmill', at: [-62.9, -36.4] },
  { model: 'windmill', at: [-60.1, -37.4] },
  { model: 'windmill', at: [-62.3, -33.7] },
  { model: 'windmill', at: [-64.6, -34.8] },
  { model: 'windmill', at: [-59.3, -35.9] },
  { model: 'windmill', at: [-63.6, -38.2] },
  { model: 'oil_pump', at: [-69.0, -38.4] },
  { model: 'oil_pump', at: [-68.6, -38.0] },
  { model: 'oil_pump', at: [-67.8, -37.8] },
  { model: 'oil_pump', at: [-69.6, -35.6] },
  { model: 'oil_pump', at: [-68.0, -45.9] },
  { model: 'oil_pump', at: [-68.9, -46.5] },
  { model: 'wind_turbine', at: [-65.2, -43.2] },
  { model: 'wind_turbine', at: [-65.5, -43.3] },
  { model: 'wind_turbine', at: [-65.3, -42.8] },
  { model: 'wind_turbine', at: [-68.5, -45.3] },
  { model: 'wind_turbine', at: [-68.3, -45.6] },
  { model: 'wind_turbine', at: [-62.9, -38.4] },
  { model: 'wind_turbine', at: [-62.7, -38.2] },
  { model: 'silo', at: [-60.9, -33.3] },
  { model: 'silo', at: [-60.6, -33.9] },
  { model: 'silo', at: [-64.3, -33.2] },
  { model: 'silo', at: [-62.0, -33.7] },
  { model: 'silo', at: [-61.6, -31.4] },
  { model: 'silo', at: [-63.2, -35.6] },
  { model: 'vineyard', at: [-68.45, -33.3] },
  { model: 'vineyard', at: [-68.1, -33.75] },
  { model: 'vineyard', at: [-68.1, -31.9] },
  { model: 'vineyard', at: [-67.75, -34.75] },
  { model: 'vineyard', at: [-65.95, -26.1] },
  { model: 'dam', at: [-68.75, -39.3] },
  { model: 'dam', at: [-56.75, -27.55] },
];

/** Dry land around a landmark, in map units. */
const LANDMARK_ROOM = 1.5;

/** World positions of rural landmarks, on the terrain, each turned a little differently. */
export function landmarkSpots(): {
  model: LandmarkModel;
  point: Point;
  position: Vector3;
  turn: number;
}[] {
  return LANDMARKS.map(({ model, at }, index) => {
    const point = nearestGround(project(...at), LANDMARK_ROOM);
    return { model, point, position: onGround(point), turn: index * 1.7 };
  });
}

/** Places along the roads, as shares of the way from one capital to the next, where a vehicle drives. */
const TRAFFIC = [0.3, 0.52, 0.71] as const;

/** Points on the roads with the way they lead, for the vehicles that travel them. */
export function trafficSpots(): { position: Vector3; turn: number }[] {
  return roadPaths().flatMap(([from, to], road) =>
    TRAFFIC.map((share, index) => {
      const [x, y] = [from![0] + (to![0] - from![0]) * share, from![1] + (to![1] - from![1]) * share];
      const heading = Math.atan2(to![0] - from![0], to![1] - from![1]);
      const turn = (road + index) % 2 ? heading : heading + Math.PI;
      return { position: onGround([x!, y!]), turn };
    }),
  );
}

const PORT_SEARCH_RADIUS = 24;
const PORT_OFFSHORE = 3;
const QUAY_ROOM = 0.8;

/** Nearest open water to a port, a little offshore so moored ships clear the coast. */
function anchorage(port: Point): Point | null {
  const terrain = getTerrain();
  const [px, py] = project(...port);
  for (let radius = 2; radius <= PORT_SEARCH_RADIUS; radius += 2) {
    for (let step = 0; step < 16; step++) {
      const angle = (step / 16) * Math.PI * 2;
      const x = px + Math.cos(angle) * radius;
      const y = py + Math.sin(angle) * radius;
      const offshore = px + Math.cos(angle) * (radius + PORT_OFFSHORE);
      const offshoreY = py + Math.sin(angle) * (radius + PORT_OFFSHORE);
      if (!landAt(terrain, x, y) && !landAt(terrain, offshore, offshoreY)) return [offshore, offshoreY];
    }
  }
  return null;
}

/**
 * Ships moored off each port, at sea level and facing away from the coast, plus the quay on land
 * where the port's crane stands.
 */
export function harborSpots(): { position: Vector3; heading: number; quay: Vector3 }[] {
  return PORTS.flatMap((port) => {
    const spot = anchorage(port);
    if (!spot) return [];
    const [x, z] = toWorld(...spot);
    const [px, py] = project(...port);
    const [cx, cz] = toWorld(px, py);
    const quay = onGround(nearestGround([px, py], QUAY_ROOM));
    return [{ position: new Vector3(x, 0, z), heading: Math.atan2(x - cx, z - cz), quay }];
  });
}

export interface CitySpot extends CityData {
  point: Point;
  position: Vector3;
}

function placeCities(cities: readonly CityData[]): CitySpot[] {
  return cities.map((city) => {
    const home = city.province ?? null;
    const point = nearestGround(project(...city.at), TOWN_ROOM, (province) => province === home);
    return { ...city, point, position: onGround(point) };
  });
}

let neighbourSpots: readonly CitySpot[] | null = null;
let argentineSpots: readonly CitySpot[] | null = null;

/** Neighbouring countries' cities, nudged onto their own country's land. */
export function neighbourCitySpots(): readonly CitySpot[] {
  neighbourSpots ??= placeCities(NEIGHBOUR_CITIES);
  return neighbourSpots;
}

/** Argentine cities beyond the provincial capitals, on Argentine land; one province's when given. */
export function argentineCitySpots(province?: string): readonly CitySpot[] {
  argentineSpots ??= placeCities(ARGENTINE_CITIES);
  return province ? argentineSpots.filter((city) => city.province === province) : argentineSpots;
}
