import { project } from './geography.js';
import type { Point } from './rings.js';

/** Provincial capitals (lon, lat); CABA keeps its Obelisco instead of a town. */
export const CAPITAL_CITIES: Record<string, Point> = {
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

/** SVG point of a province's capital city. */
export function cityPoint(id: string): Point {
  return project(...CAPITAL_CITIES[id]!);
}
