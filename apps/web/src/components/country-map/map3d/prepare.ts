import { MAP_PROVINCES } from '../palette.js';
import { getTerrain } from '../map/terrain.js';
import { argentineCitySpots, neighbourCitySpots } from './campaign.js';
import { neighbourGeometrySteps, provinceGeometry } from './geometry.js';
import { groundAt } from './ground.js';
import { preloadModels } from './models.js';
import { unpackLand } from './pack/land.js';
import { loadMapPack } from './pack/mapPack.js';
import { ruralSpots } from './regions.js';
import { provinceEdgeSteps } from './provinceEdges.js';
import { prefetchGround, reliefRasterSteps } from './relief.js';
import { finishInSlices } from './steps.js';
import type { Steps } from './steps.js';
import { cityTown } from './townPlan.js';

/** What can be painted while the land is still on its way. */
function* pictureSteps(): Steps<void> {
  getTerrain();
  yield;
  yield* reliefRasterSteps();
  yield* provinceEdgeSteps();
}

/** Everything about the land and its cities that is the same in every game. */
function* landSteps(): Steps<void> {
  for (const id of MAP_PROVINCES.keys()) {
    provinceGeometry(id);
    yield;
  }
  yield* neighbourGeometrySteps();
  groundAt(0, 0);
  yield;
  for (const id of MAP_PROVINCES.keys()) {
    ruralSpots(id);
    yield;
  }
  for (const city of [...argentineCitySpots(), ...neighbourCitySpots()]) {
    cityTown(city);
    yield;
  }
}

async function prepareLand() {
  const download = loadMapPack();
  await finishInSlices(pictureSteps());
  const pack = await download;
  prefetchGround();
  if (pack) unpackLand(pack);
  await finishInSlices(landSteps());
}

let prepared: Promise<unknown> | null = null;

/** Builds the land in short slices while the models download, so opening the map never freezes the page. */
export function prepareMap(): Promise<unknown> {
  prepared ??= Promise.all([prepareLand(), preloadModels()]);
  return prepared;
}
