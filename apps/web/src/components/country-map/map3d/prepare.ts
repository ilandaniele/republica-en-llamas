import { MAP_PROVINCES } from '../palette.js';
import { getTerrain } from '../map/terrain.js';
import { argentineCitySpots, neighbourCitySpots } from './campaign.js';
import { neighbourGeometrySteps, provinceGeometry } from './geometry.js';
import { groundAt } from './ground.js';
import { preloadModels } from './models.js';
import { ruralSpots } from './regions.js';
import { reliefRasterSteps } from './relief.js';
import { finishInSlices } from './steps.js';
import type { Steps } from './steps.js';
import { cityTown } from './townPlan.js';

/** Everything about the land and its cities that is the same in every game. */
function* landSteps(): Steps<void> {
  getTerrain();
  yield;
  for (const id of MAP_PROVINCES.keys()) {
    provinceGeometry(id);
    yield;
  }
  yield* neighbourGeometrySteps();
  groundAt(0, 0);
  yield;
  yield* reliefRasterSteps();
  for (const id of MAP_PROVINCES.keys()) {
    ruralSpots(id);
    yield;
  }
  for (const city of [...argentineCitySpots(), ...neighbourCitySpots()]) {
    cityTown(city);
    yield;
  }
}

let prepared: Promise<unknown> | null = null;

/** Builds the land in short slices while the models download, so opening the map never freezes the page. */
export function prepareMap(): Promise<unknown> {
  prepared ??= Promise.all([finishInSlices(landSteps()), preloadModels()]);
  return prepared;
}
