import { CAPITAL_CITIES } from '../map/capitals.js';
import { smoothstep } from '../map/elevation.js';
import { project } from '../map/geography.js';
import type { Point } from '../map/rings.js';
import { getTerrain, sampleElevation } from '../map/terrain.js';
import { ARGENTINE_CITIES, NEIGHBOUR_CITIES } from './cityData.js';

/** Around a town the ground is level this far, and back to its natural height this far, in map units. */
const LEVEL = 13;
const NATURAL = 26;
/** Between two towns at different heights, each keeps its own level around it. */
const NEAREST_WINS = 6;

interface Site {
  centre: Point;
  elevation: number;
}

const bucketOf = (value: number) => Math.floor(value / NATURAL);
let sites: Map<string, Site[]> | null = null;

/** Every town, under each cell of a coarse grid it can reach. */
function townSites(): Map<string, Site[]> {
  if (sites) return sites;
  sites = new Map();
  const cities = [...ARGENTINE_CITIES, ...NEIGHBOUR_CITIES].map(({ at }) => at);
  for (const place of [...Object.values(CAPITAL_CITIES), ...cities]) {
    const centre = project(...place);
    const site: Site = { centre, elevation: sampleElevation(getTerrain(), ...centre) };
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const key = `${bucketOf(centre[0]) + dx},${bucketOf(centre[1]) + dy}`;
        sites.set(key, [...(sites.get(key) ?? []), site]);
      }
    }
  }
  return sites;
}

/** Elevation of the ground, levelled where a town stands so its streets need no terraces. */
export function levelled(x: number, y: number): number {
  const natural = sampleElevation(getTerrain(), x, y);
  let strongest = 0;
  let weights = 0;
  let levels = 0;
  for (const { centre, elevation: level } of townSites().get(`${bucketOf(x)},${bucketOf(y)}`) ?? []) {
    const levelling = smoothstep(NATURAL, LEVEL, Math.hypot(x - centre[0], y - centre[1]));
    const weight = levelling ** NEAREST_WINS;
    strongest = Math.max(strongest, levelling);
    weights += weight;
    levels += level * weight;
  }
  return weights === 0 ? natural : natural + (levels / weights - natural) * strongest;
}
