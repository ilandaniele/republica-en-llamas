import { Vector3 } from 'three';
import { CAPITAL, CONQUEST_ADJACENCY } from '@republica/game-engine';
import type { ConquestProvince } from '@republica/game-engine';
import { project, unproject } from '../map/geography.js';
import type { Point } from '../map/rings.js';
import {
  LAND_ARGENTINA,
  LAND_NEIGHBOUR,
  TERRAIN_BOUNDS,
  getTerrain,
  landAt,
  sampleElevation,
} from '../map/terrain.js';
import { drape, terrainY } from './terrainMesh.js';
import { toWorld } from './world.js';

/** Provincial capitals (lon, lat); CABA keeps its Obelisco instead of a town. */
const CAPITAL_CITIES: Record<string, Point> = {
  '02': [-58.38, -34.6],
  '06': [-57.95, -34.92],
  '10': [-65.78, -28.47],
  '14': [-64.18, -31.42],
  '18': [-58.83, -27.47],
  '22': [-59.2, -27.3],
  '26': [-65.1, -43.3],
  '30': [-60.52, -31.73],
  '34': [-58.18, -26.18],
  '38': [-65.3, -24.19],
  '42': [-64.29, -36.62],
  '46': [-66.85, -29.41],
  '50': [-68.83, -32.89],
  '54': [-55.9, -27.37],
  '58': [-68.06, -38.95],
  '62': [-63.0, -40.81],
  '66': [-65.41, -24.78],
  '70': [-68.54, -31.54],
  '74': [-66.34, -33.3],
  '78': [-69.6, -51.6],
  '82': [-60.7, -31.63],
  '86': [-64.26, -27.79],
  '90': [-65.22, -26.82],
  '94': [-68.3, -54.8],
};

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

const ROAD_LIFT = 0.006;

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

/** One road per pair of neighbouring provinces, capital to capital over land, draped over the relief. */
export function roadPaths(): Vector3[][] {
  const roads: Vector3[][] = [];
  for (const [id, neighbours] of Object.entries(CONQUEST_ADJACENCY)) {
    for (const other of neighbours) {
      if (other <= id || id === CAPITAL || other === CAPITAL) continue;
      if (!CAPITAL_CITIES[id] || !CAPITAL_CITIES[other]) continue;
      const from = cityPoint(id);
      const to = cityPoint(other);
      if (overLand(from, to)) roads.push(drape([from, to], ROAD_LIFT, 2));
    }
  }
  return roads;
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

/** Chance of a tree per lattice cell: thick Chaco, Yungas and Misiones forest, Andean-Patagonian woods, Pampa groves. */
export function treeDensity(lon: number, lat: number, elevation: number): number {
  if (elevation > 2600) return 0;
  const northEast = smoothstep(-31, -28, lat) * smoothstep(-64, -61, lon);
  const yungas = smoothstep(-28, -26, lat) * smoothstep(-66.5, -65.5, lon) * smoothstep(2200, 900, elevation);
  const andean = smoothstep(-38, -40, lat) * smoothstep(-70.8, -71.6, lon);
  const pampa = smoothstep(-39, -36, lat) * smoothstep(-31, -33, lat) * smoothstep(-64, -62, lon) * 0.05;
  return Math.min(0.9, Math.max(northEast * 0.55, yungas * 0.7, andean * 0.8, pampa));
}

function hash(a: number, b: number): number {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const TREE_SPACING = 6;
export const MAX_TREES = 1400;

/** Deterministic tree spots in SVG units, densest where the biome is forest, thinned evenly to the cap. */
export function treeSpots(): Point[] {
  const terrain = getTerrain();
  const spots: Point[] = [];
  for (let y = TERRAIN_BOUNDS.y; y < TERRAIN_BOUNDS.y + TERRAIN_BOUNDS.height; y += TREE_SPACING) {
    for (let x = TERRAIN_BOUNDS.x; x < TERRAIN_BOUNDS.x + TERRAIN_BOUNDS.width; x += TREE_SPACING) {
      const px = x + (hash(x, y) - 0.5) * TREE_SPACING;
      const py = y + (hash(y, x) - 0.5) * TREE_SPACING;
      if (!landAt(terrain, px, py)) continue;
      const [lon, lat] = unproject(px, py);
      if (hash(px, py) < treeDensity(lon, lat, sampleElevation(terrain, px, py))) spots.push([px, py]);
    }
  }
  const stride = Math.max(1, spots.length / MAX_TREES);
  return Array.from(
    { length: Math.min(MAX_TREES, spots.length) },
    (_, index) => spots[Math.floor(index * stride)]!,
  );
}

export const TURMOIL_UNREST = 65;
/** Police take to the streets from this unrest on. */
export const POLICE_UNREST = 40;

/** True when the province is restless enough for patrol cars: tense streets or open turmoil. */
export function policed(province: ConquestProvince): boolean {
  return province.unrest >= POLICE_UNREST || inTurmoil(province);
}

/** True when the province burns: held by rebels, invaders or the resistance, or close to revolt. */
export function inTurmoil(province: ConquestProvince): boolean {
  return province.force !== 'state' || province.unrest >= TURMOIL_UNREST;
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
/** Pampas windmills and oil fields (lon, lat): Vaca Muerta, Catriel, Malargüe and the San Jorge gulf. */
export type LandmarkModel = 'windmill' | 'oil_pump' | 'wind_turbine' | 'silo';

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

/** Main cities of the neighbouring countries, sized 0–1 like provinces, so the continent around Argentina is lived in. */
/** Large Argentine cities that are not provincial capitals. */
const ARGENTINE_CITIES: readonly { name: string; province: string; at: Point; size: number }[] = [
  { name: 'Rosario', province: '82', at: [-60.65, -32.95], size: 0.7 },
  { name: 'Mar del Plata', province: '06', at: [-57.55, -38.0], size: 0.55 },
  { name: 'Bahía Blanca', province: '06', at: [-62.27, -38.72], size: 0.4 },
  { name: 'Río Cuarto', province: '14', at: [-64.35, -33.12], size: 0.3 },
  { name: 'Villa María', province: '14', at: [-63.24, -32.41], size: 0.2 },
  { name: 'Tandil', province: '06', at: [-59.13, -37.32], size: 0.2 },
  { name: 'San Rafael', province: '50', at: [-68.33, -34.62], size: 0.2 },
  { name: 'Bariloche', province: '62', at: [-71.31, -41.13], size: 0.25 },
  { name: 'Comodoro Rivadavia', province: '26', at: [-67.48, -45.86], size: 0.3 },
  { name: 'Puerto Madryn', province: '26', at: [-65.04, -42.77], size: 0.2 },
  { name: 'Trelew', province: '26', at: [-65.3, -43.25], size: 0.2 },
  { name: 'Concordia', province: '30', at: [-58.02, -31.39], size: 0.2 },
  { name: 'San Nicolás', province: '06', at: [-60.22, -33.33], size: 0.2 },
  { name: 'Junín', province: '06', at: [-60.95, -34.59], size: 0.15 },
  { name: 'Olavarría', province: '06', at: [-60.32, -36.89], size: 0.15 },
  { name: 'Pergamino', province: '06', at: [-60.57, -33.89], size: 0.15 },
  { name: 'Reconquista', province: '82', at: [-59.65, -29.15], size: 0.12 },
  { name: 'Oberá', province: '54', at: [-55.12, -27.49], size: 0.12 },
  { name: 'General Roca', province: '62', at: [-67.58, -39.03], size: 0.15 },
  { name: 'Río Grande', province: '94', at: [-67.7, -53.79], size: 0.15 },
  { name: 'Caleta Olivia', province: '78', at: [-67.53, -46.44], size: 0.12 },
  { name: 'Tartagal', province: '66', at: [-63.8, -22.52], size: 0.1 },
  { name: 'San Francisco', province: '14', at: [-62.08, -31.43], size: 0.12 },
  { name: 'Zárate', province: '06', at: [-59.03, -34.1], size: 0.12 },
];

const NEIGHBOUR_CITIES: readonly { name: string; at: Point; size: number }[] = [
  { name: 'Santiago', at: [-70.65, -33.45], size: 0.9 },
  { name: 'Valparaíso', at: [-71.4, -33.1], size: 0.35 },
  { name: 'Concepción', at: [-72.9, -36.8], size: 0.35 },
  { name: 'Temuco', at: [-72.6, -38.7], size: 0.2 },
  { name: 'Puerto Montt', at: [-72.9, -41.45], size: 0.2 },
  { name: 'Punta Arenas', at: [-70.9, -53.15], size: 0.15 },
  { name: 'Antofagasta', at: [-70.35, -23.65], size: 0.25 },
  { name: 'Iquique', at: [-70.1, -20.25], size: 0.15 },
  { name: 'Montevideo', at: [-56.15, -34.85], size: 0.7 },
  { name: 'Punta del Este', at: [-54.95, -34.95], size: 0.15 },
  { name: 'Salto', at: [-57.95, -31.4], size: 0.15 },
  { name: 'Asunción', at: [-57.6, -25.3], size: 0.55 },
  { name: 'Ciudad del Este', at: [-54.6, -25.5], size: 0.25 },
  { name: 'Encarnación', at: [-55.9, -27.35], size: 0.15 },
  { name: 'Santa Cruz', at: [-63.2, -17.8], size: 0.5 },
  { name: 'Sucre', at: [-65.25, -19.05], size: 0.2 },
  { name: 'Tarija', at: [-64.7, -21.55], size: 0.15 },
  { name: 'Potosí', at: [-65.75, -19.6], size: 0.15 },
  { name: 'São Paulo', at: [-46.65, -23.55], size: 1 },
  { name: 'Río de Janeiro', at: [-43.2, -22.9], size: 0.9 },
  { name: 'Curitiba', at: [-49.25, -25.45], size: 0.45 },
  { name: 'Florianópolis', at: [-48.55, -27.6], size: 0.3 },
  { name: 'Porto Alegre', at: [-51.2, -30.05], size: 0.55 },
  { name: 'Campo Grande', at: [-54.6, -20.45], size: 0.3 },
];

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

export interface CitySpot {
  name: string;
  size: number;
  point: Point;
  position: Vector3;
}

function citySpots(cities: readonly { name: string; at: Point; size: number }[], land: number): CitySpot[] {
  return cities.map(({ name, at, size }) => {
    const [x, y] = onLand(project(...at), land);
    const [wx, wz] = toWorld(x, y);
    return { name, size, point: [x, y], position: new Vector3(wx, terrainY(x, y), wz) };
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
