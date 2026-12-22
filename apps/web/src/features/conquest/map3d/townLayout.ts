import type { Matrix4 } from 'three';
import { placed } from './placement.js';

const MIN_HOUSES = 3;
const MAX_HOUSES = 34;
const HOUSE_GAP = 0.052;
/** Share of a town, right around its towers, that is apartment blocks; the rest are modern houses and the region's own homes. */
const APARTMENT_SHARE = 0.22;

export type BuildingKind = 'tall' | 'apartments' | 'houses' | 'regional';

function kindOf(index: number, count: number, towers: number): BuildingKind {
  if (index < towers) return 'tall';
  if (index < towers + Math.ceil(count * APARTMENT_SHARE)) return 'apartments';
  return index % 3 === 0 ? 'houses' : 'regional';
}

/** Buildings in a provincial capital, from the province's weight relative to the heaviest one. */
export const townHouses = (size: number) =>
  Math.round(MIN_HOUSES + Math.sqrt(size) * (MAX_HOUSES - MIN_HOUSES));

/** How far from the centre the nth building stands, and so how far a town of n buildings reaches. */
export const townRadius = (houses: number) => HOUSE_GAP * Math.sqrt(houses + 1.5);

/** Buildings spiralling out from the centre of a town, its towers first. */
export function townLayout(count: number, towers: number): { kind: BuildingKind; matrix: Matrix4 }[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = index * 2.399963;
    const radius = townRadius(index);
    const turn = (((index * 53) % 90) * Math.PI) / 180;
    return {
      kind: kindOf(index, count, towers),
      matrix: placed(
        [Math.cos(angle) * radius, 0, Math.sin(angle) * radius],
        turn,
        0.8 + ((index * 37) % 5) * 0.08,
      ),
    };
  });
}
