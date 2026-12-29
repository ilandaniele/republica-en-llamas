import { loadMapPack } from '../map3d/pack/mapPack.js';
import { loadMapViewMode, supportsWebGL } from './mapViewMode.js';

/** The 3D map in its own chunk, with its land already built. */
export async function loadMap3D() {
  void loadMapPack();
  const [map] = await Promise.all([
    import('../map3d/ConquestMap3D.js'),
    import('../map3d/prepare.js').then(({ prepareMap }) => prepareMap()),
  ]);
  return map;
}

export function prefetchMap3D() {
  void loadMap3D().catch(() => undefined);
}

/** Gets the 3D map ready ahead of time for players whose map opens in 3D. */
export function prefetchMap() {
  if (loadMapViewMode() === '3d' && supportsWebGL()) prefetchMap3D();
}
