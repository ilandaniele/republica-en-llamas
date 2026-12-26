import { cityAt, placeAt } from './grid.js';
import type { PlaceKind } from './grid.js';

export type Spot = PlaceKind | 'city';

/** What kind of place a cell is, or null in the open country. */
export const spotAt = (cell: number): Spot | null => placeAt(cell)?.kind ?? (cityAt(cell) ? 'city' : null);
