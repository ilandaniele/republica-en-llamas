import { Vector3 } from 'three';
import { CAPITAL, CONQUEST_ADJACENCY } from '@republica/game-engine';
import { smoothstep } from '../map/elevation.js';
import { project, unproject } from '../map/geography.js';
import type { Point, Ring } from '../map/rings.js';
import {
  LAND_ARGENTINA,
  LAND_NEIGHBOUR,
  TERRAIN_BOUNDS,
  getTerrain,
  landAt,
  sampleElevation,
} from '../map/terrain.js';
import { tropical, tropicalHumidity } from '../map/tropics.js';
import { ARGENTINE_CITIES, CAPITAL_CITIES, NEIGHBOUR_CITIES } from './cityData.js';
import type { CityData } from './cityData.js';
import { terrainY } from './terrainMesh.js';
import { toWorld } from './world.js';

/** Names of the provincial capitals, shown under each town. */
export const CAPITAL_NAMES: Record<string, string> = {
  '06': 'La Plata',
  '10': 'Catamarca',
  '14': 'Córdoba',
  '18': 'Corrientes',
  '22': 'Resistencia',
  '26': 'Rawson',
  '30': 'Paraná',
  '34': 'Formosa',
  '38': 'Jujuy',
  '42': 'Santa Rosa',
  '46': 'La Rioja',
  '50': 'Mendoza',
  '54': 'Posadas',
  '58': 'Neuquén',
  '62': 'Viedma',
  '66': 'Salta',
  '70': 'San Juan',
  '74': 'San Luis',
  '78': 'Río Gallegos',
  '82': 'Santa Fe',
  '86': 'Santiago del Estero',
  '90': 'Tucumán',
  '94': 'Ushuaia',
};

/** SVG point of a province's capital city. */
export function cityPoint(id: string): Point {
  return project(...CAPITAL_CITIES[id]!);
}

/** World position of the capital city, on the ground of its province before any lift. */
export function cityAnchor(id: string): Vector3 {
  const [x, y] = cityPoint(id);
  const [wx, wz] = toWorld(x, y);
  return new Vector3(wx, terrainY(x, y), wz);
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
  { top: BACKGROUND_FROM, bottom: TERRAIN_BOUNDS.y + TERRAIN_BOUNDS.height, spacing: 6, most: 1400 },
  { top: TERRAIN_BOUNDS.y, bottom: BACKGROUND_FROM, spacing: 15, most: 900 },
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
  [-58.3, -34.6],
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
  { model: 'wind_turbine', at: [-67.7, -45.7] },
  { model: 'wind_turbine', at: [-67.5, -45.9] },
  { model: 'wind_turbine', at: [-62.4, -38.5] },
  { model: 'wind_turbine', at: [-62.2, -38.6] },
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

/** World positions of rural landmarks, on the terrain, each turned a little differently. */
export function landmarkSpots(): {
  model: LandmarkModel;
  point: Point;
  position: Vector3;
  turn: number;
}[] {
  return LANDMARKS.map(({ model, at }, index) => {
    const [x, y] = project(...at);
    const [wx, wz] = toWorld(x, y);
    return { model, point: [x, y], position: new Vector3(wx, terrainY(x, y), wz), turn: index * 1.7 };
  });
}

/** Places along the roads, as shares of the way from one capital to the next, where a vehicle drives. */
const TRAFFIC = [0.3, 0.52, 0.71] as const;

/** Points on the roads with the way they lead, for the vehicles that travel them. */
export function trafficSpots(): { position: Vector3; turn: number }[] {
  return roadPaths().flatMap(([from, to], road) =>
    TRAFFIC.map((share, index) => {
      const [x, y] = [from![0] + (to![0] - from![0]) * share, from![1] + (to![1] - from![1]) * share];
      const [wx, wz] = toWorld(x, y);
      const heading = Math.atan2(to![0] - from![0], to![1] - from![1]);
      const turn = (road + index) % 2 ? heading : heading + Math.PI;
      return { position: new Vector3(wx, terrainY(x, y), wz), turn };
    }),
  );
}

const PORT_SEARCH_RADIUS = 24;
const PORT_OFFSHORE = 3;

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
 * where the port's crane stands (null when the port point itself falls in the water).
 */
export function harborSpots(): { position: Vector3; heading: number; quay: Vector3 | null }[] {
  return PORTS.flatMap((port) => {
    const spot = anchorage(port);
    if (!spot) return [];
    const [x, z] = toWorld(...spot);
    const [px, py] = project(...port);
    const [cx, cz] = toWorld(px, py);
    const quay = landAt(getTerrain(), px, py) ? new Vector3(cx, terrainY(px, py), cz) : null;
    return [{ position: new Vector3(x, 0, z), heading: Math.atan2(x - cx, z - cz), quay }];
  });
}

const CITY_SEARCH_RADIUS = 30;

/** The point itself, or the nearest cell of the given land kind when the coarse coastline or border misses it. */
function onLand([px, py]: Point, land: number): Point {
  const terrain = getTerrain();
  if (landAt(terrain, px, py) === land) return [px, py];
  for (let radius = 2; radius <= CITY_SEARCH_RADIUS; radius += 2) {
    for (let step = 0; step < 16; step++) {
      const angle = (step / 16) * Math.PI * 2;
      const x = px + Math.cos(angle) * radius;
      const y = py + Math.sin(angle) * radius;
      if (landAt(terrain, x, y) === land) return [x, y];
    }
  }
  return [px, py];
}

export interface CitySpot extends CityData {
  point: Point;
  position: Vector3;
}

function citySpots<T extends CityData>(cities: readonly T[], land: number): (T & CitySpot)[] {
  return cities.map((city) => {
    const [x, y] = onLand(project(...city.at), land);
    const [wx, wz] = toWorld(x, y);
    return { ...city, point: [x, y], position: new Vector3(wx, terrainY(x, y), wz) };
  });
}

/** Neighbouring countries' cities, nudged onto their own country's land. */
export function neighbourCitySpots(): CitySpot[] {
  return citySpots(NEIGHBOUR_CITIES, LAND_NEIGHBOUR);
}

/** Argentine cities beyond the provincial capitals, on Argentine land; one province's when given. */
export function argentineCitySpots(province?: string): CitySpot[] {
  const cities = province ? ARGENTINE_CITIES.filter((city) => city.province === province) : ARGENTINE_CITIES;
  return citySpots(cities, LAND_ARGENTINA);
}
