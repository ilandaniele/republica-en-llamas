import { WORLD_FROM } from './camera.js';

/** When a place name gives way: the lowest rank goes first, and none shows from beyond its reach. */
export interface PlaceRank {
  rank: number;
  /** Farthest camera distance, in world units, at which the name is worth showing. */
  reach: number;
}

/** Pixels between a town and its name, whatever the zoom. */
export const CITY_NAME_DROP = 6;

const ALWAYS = Infinity;
/** Beyond it, the names of the whole world take the place of those around Argentina. */
const UNTIL_THE_WORLD = WORLD_FROM;

export const COUNTRY_RANK: PlaceRank = { rank: 100, reach: UNTIL_THE_WORLD };
export const NATIONAL_CAPITAL_RANK: PlaceRank = { rank: 110, reach: UNTIL_THE_WORLD };
export const ISLANDS_RANK: PlaceRank = { rank: 105, reach: UNTIL_THE_WORLD };
export const SEA_RANK: PlaceRank = { rank: 20, reach: UNTIL_THE_WORLD };

/** Countries on the view of the world, in the order they come. */
export const nationRank = (order: number): PlaceRank => ({ rank: 90 - order * 0.2, reach: ALWAYS });

/** Cities in the scenery, from the smallest town (size 0) to São Paulo (1). */
export function cityRank(size: number, capital = false): PlaceRank {
  return { rank: 10 + size * 50 + (capital ? 20 : 0), reach: 6 + size * 40 + (capital ? 18 : 0) };
}

/** Provincial capitals are where the game happens: above any city of the scenery. */
export function provincialCapitalRank(size: number): PlaceRank {
  return { rank: 80 + size * 15, reach: 26 + size * 14 };
}
