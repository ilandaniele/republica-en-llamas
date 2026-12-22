import { Vector3 } from 'three';
import { argentineCitySpots, landmarkSpots, neighbourCitySpots, roadPaths } from './campaign.js';
import type { CitySpot } from './campaign.js';
import type { Footprint, GroundMarks } from './groundMarks.js';
import { provinceRegion, regionOfPoint, ruralSpots } from './regions.js';
import { BLOCK } from './townLayout.js';
import { cityTown, provinceTown, townBase } from './townPlan.js';
import type { TownPlan } from './townPlan.js';
import { WORLD_SCALE, toMap } from './world.js';
import { BUILDING_FACTOR } from './zoomScale.js';

/** A block wears the ground a little past its own streets, so towns end in lots and gardens. */
const BLOCK_WEAR = ((BLOCK * BUILDING_FACTOR) / WORLD_SCALE) * 0.72;
const YARD = 0.9;
const WORKS = 1.4;

const at = new Vector3();

function townMarks(base: Vector3, { streets }: TownPlan): Footprint[] {
  return streets.map((street) => {
    const { x, z } = at.setFromMatrixPosition(street).multiplyScalar(BUILDING_FACTOR).add(base);
    return { at: toMap(x, z), radius: BLOCK_WEAR };
  });
}

const cityMarks = ({ position, point, size }: CitySpot) =>
  townMarks(position, cityTown(position, size, regionOfPoint(point)));

/** Everything people have built, as the ground remembers it; `sizes` are the provinces' relative weights. */
export function countryMarks(sizes: Record<string, number>): GroundMarks {
  const capitals = Object.entries(sizes).flatMap(([id, size]) =>
    townMarks(townBase(id), provinceTown(id, size, provinceRegion(id))),
  );
  const cities = [...argentineCitySpots(), ...neighbourCitySpots()].flatMap(cityMarks);
  const yards = Object.keys(sizes).flatMap((id) =>
    ruralSpots(id).map(({ point }) => ({ at: point, radius: YARD })),
  );
  const works = landmarkSpots()
    .filter(({ model }) => model !== 'dam')
    .map(({ point }) => ({ at: point, radius: WORKS }));
  return { urban: [...capitals, ...cities], worn: [...yards, ...works], roads: roadPaths() };
}
