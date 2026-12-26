import { CAPITAL_CITIES } from '../map/capitals.js';
import { smoothstep } from '../map/elevation.js';
import { project } from '../map/geography.js';
import type { Point } from '../map/rings.js';
import { getTerrain, sampleElevation } from '../map/terrain.js';
import { crags } from './crags.js';
import { ARGENTINE_CITIES, NEIGHBOUR_CITIES } from './cityData.js';

/** Around a town the ground is level this far, and back to its natural height this far, in map units. */
const LEVEL = 13;
const NATURAL = 26;
/** The shore of a town is a quay up to the first of these distances, and a beach from the second on. */
const QUAY = [8, 12] as const;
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

export interface LevelledGround {
  elevation: number;
  /** How much of a quay its shore would be, from 0 to 1. */
  quay: number;
}

/** Elevation of the drawn ground, with the crags of its mountains and levelled where a town stands so its streets need no terraces. */
export function levelled(x: number, y: number): LevelledGround {
  const natural = sampleElevation(getTerrain(), x, y) + crags(x, y);
  let strongest = 0;
  let quay = 0;
  let weights = 0;
  let levels = 0;
  for (const { centre, elevation: level } of townSites().get(`${bucketOf(x)},${bucketOf(y)}`) ?? []) {
    const distance = Math.hypot(x - centre[0], y - centre[1]);
    const levelling = smoothstep(NATURAL, LEVEL, distance);
    quay = Math.max(quay, 1 - smoothstep(...QUAY, distance));
    const weight = levelling ** NEAREST_WINS;
    strongest = Math.max(strongest, levelling);
    weights += weight;
    levels += level * weight;
  }
  const elevation = weights === 0 ? natural : natural + (levels / weights - natural) * strongest;
  return { elevation, quay };
}
