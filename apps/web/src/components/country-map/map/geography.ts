import type { Point, Ring } from './rings.js';
import { SOUTH_AMERICA } from './southAmerica.js';

/**
 * Same equirectangular projection as scripts/build-conquest-map.mjs (cos 38 deg, 8-unit padding),
 * so hand-traced context in degrees lands on the province paths.
 */
const COS_LAT = Math.cos((38 * Math.PI) / 180);
const MIN_X = -57.97126323816598;
const MIN_Y = 21.780857;
const SCALE = 24.451701416898914;
const PADDING = 8;

export function project(lon: number, lat: number): Point {
  return [(lon * COS_LAT - MIN_X) * SCALE + PADDING, (-lat - MIN_Y) * SCALE + PADDING];
}

export function unproject(x: number, y: number): Point {
  return [((x - PADDING) / SCALE + MIN_X) / COS_LAT, -((y - PADDING) / SCALE + MIN_Y)];
}

/** Map units per degree of latitude; also km per unit is 111 / this. */
export const UNITS_PER_DEGREE = SCALE;

type LonLat = readonly [number, number];
const projectAll = (points: readonly LonLat[]): Ring => points.map(([lon, lat]) => project(lon, lat));

/** Every other South American country, and the isthmus up to Costa Rica. */
export const NEIGHBOURS: readonly Ring[] = SOUTH_AMERICA.rings;

/** Borders between those countries; the ones with Argentina are province edges. */
export const COUNTRY_BORDERS: readonly Ring[] = SOUTH_AMERICA.borders;

export interface River {
  points: Ring;
  major: boolean;
}

const river = (major: boolean, points: LonLat[]): River => ({ major, points: projectAll(points) });

export const RIVERS: readonly River[] = [
  river(true, [
    [-54.3, -24.07],
    [-54.45, -24.8],
    [-54.59, -25.55],
    [-54.65, -26],
    [-54.95, -26.7],
    [-55.45, -27.2],
    [-55.9, -27.37],
    [-56.7, -27.5],
    [-57.6, -27.35],
    [-58.6, -27.3],
    [-58.85, -27.6],
    [-59.05, -28.5],
    [-59.27, -29.15],
    [-59.53, -30],
    [-59.65, -30.75],
    [-60.52, -31.73],
    [-60.64, -32.07],
    [-60.63, -32.95],
    [-60.2, -33.33],
    [-59.6, -33.7],
    [-59.03, -34.1],
    [-58.5, -34.3],
  ]),
  river(true, [
    [-53.8, -27.15],
    [-54.2, -27.3],
    [-55.13, -27.87],
    [-56.04, -28.55],
    [-57.09, -29.71],
    [-57.64, -30.25],
    [-57.98, -31.39],
    [-58.15, -32.22],
    [-58.3, -33.12],
    [-58.42, -33.88],
  ]),
  river(true, [
    [-57.9, -22.1],
    [-57.6, -24],
    [-57.68, -25.35],
    [-57.9, -25.9],
    [-58.2, -26.4],
    [-58.5, -26.9],
    [-58.6, -27.3],
  ]),
  river(false, [
    [-62.65, -22.25],
    [-61, -23.2],
    [-59.9, -24],
    [-58.6, -24.9],
    [-57.68, -25.35],
  ]),
  river(false, [
    [-64.4, -22.75],
    [-63.9, -23.3],
    [-63.2, -23.7],
    [-62.3, -24.3],
    [-61.2, -25.1],
    [-60.2, -26],
    [-59.2, -26.6],
    [-58.5, -26.95],
  ]),
  river(false, [
    [-64.9, -25.3],
    [-63.8, -26.4],
    [-62.7, -27.6],
    [-61.9, -28.9],
    [-61, -30.2],
    [-60.7, -31.65],
  ]),
  river(false, [
    [-69.8, -36.85],
    [-68.8, -37.5],
    [-67.9, -38],
    [-66.6, -38.6],
    [-65.3, -38.9],
    [-64.1, -39.2],
    [-63, -39.5],
    [-62.1, -39.85],
  ]),
  river(true, [
    [-71.1, -40.95],
    [-70.3, -40],
    [-69.2, -39.4],
    [-68, -38.98],
    [-67, -39.1],
    [-65.8, -39.4],
    [-65, -40.1],
    [-64.2, -40.6],
    [-63, -40.8],
    [-62.8, -41.03],
  ]),
  river(false, [
    [-70.7, -36.9],
    [-70, -37.8],
    [-69.2, -38.6],
    [-68, -38.98],
  ]),
  river(false, [
    [-71.3, -41.8],
    [-70.5, -42.2],
    [-69.6, -42.9],
    [-68.6, -43.6],
    [-67.6, -43.7],
    [-66.4, -43.5],
    [-65.4, -43.33],
  ]),
  river(false, [
    [-72, -50.2],
    [-70.8, -50.15],
    [-69.5, -50.25],
    [-68.4, -50.1],
  ]),
  ...SOUTH_AMERICA.rivers,
];

export type GeoLabelKind = 'country' | 'sea' | 'islands';

export interface GeoLabel {
  key: string;
  es: string;
  en: string;
  kind: GeoLabelKind;
  at: Point;
  /** Degrees, for the 2D map; 3D labels always face the camera. */
  rotate?: number;
  /** Placed for the view of Argentina: hidden when the whole continent is on screen. */
  regional?: true;
}

const label = (
  key: string,
  es: string,
  en: string,
  kind: GeoLabelKind,
  [lon, lat]: LonLat,
  options: Pick<GeoLabel, 'rotate' | 'regional'> = {},
): GeoLabel => ({ key, es, en, kind, at: project(lon, lat), ...options });

export const GEO_LABELS: readonly GeoLabel[] = [
  label('chile', 'Chile', 'Chile', 'country', [-73.4, -45.6], { rotate: -78 }),
  label('bolivia', 'Bolivia', 'Bolivia', 'country', [-64.6, -19.4]),
  label('paraguay', 'Paraguay', 'Paraguay', 'country', [-58.9, -23.2]),
  label('brasil', 'Brasil', 'Brazil', 'country', [-52.5, -11]),
  label('brasil-south', 'Brasil', 'Brazil', 'country', [-51.4, -27.6], { regional: true }),
  label('uruguay', 'Uruguay', 'Uruguay', 'country', [-56, -32.9]),
  label('peru', 'Perú', 'Peru', 'country', [-74.6, -9.6]),
  label('ecuador', 'Ecuador', 'Ecuador', 'country', [-78.4, -1.6]),
  label('colombia', 'Colombia', 'Colombia', 'country', [-72.6, 3.2]),
  label('venezuela', 'Venezuela', 'Venezuela', 'country', [-65.6, 7]),
  label('guyana', 'Guyana', 'Guyana', 'country', [-59, 4.6]),
  label('suriname', 'Surinam', 'Suriname', 'country', [-55.9, 3.9]),
  label('french-guiana', 'Guayana Francesa', 'French Guiana', 'country', [-52.9, 3.4]),
  label('atlantic', 'Océano Atlántico', 'Atlantic Ocean', 'sea', [-58.5, -45], { regional: true }),
  label('atlantic-north', 'Océano Atlántico', 'Atlantic Ocean', 'sea', [-31, -20]),
  label('pacific', 'Océano Pacífico', 'Pacific Ocean', 'sea', [-77.6, -36], { rotate: -90, regional: true }),
  label('pacific-north', 'Océano Pacífico', 'Pacific Ocean', 'sea', [-82.5, -17]),
  label('caribbean', 'Mar Caribe', 'Caribbean Sea', 'sea', [-72, 13.6]),
  label('plata', 'Río de la Plata', 'Río de la Plata', 'sea', [-56.6, -35.45], { regional: true }),
  label('malvinas', 'Islas Malvinas', 'Malvinas Islands', 'islands', [-59.3, -52.75]),
];
