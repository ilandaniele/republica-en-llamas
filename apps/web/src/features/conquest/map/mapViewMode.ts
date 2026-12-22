import { browserStorage } from '../../../lib/browserStorage.js';

export type MapViewMode = '2d' | '3d';

export const MAP_VIEW_KEY = 'conquest.mapView.v1';

/** 2D unless the player chose 3D before: the 3D chunk only loads after an explicit choice. */
export function loadMapViewMode(): MapViewMode {
  return browserStorage.getItem(MAP_VIEW_KEY) === '3d' ? '3d' : '2d';
}

export function saveMapViewMode(mode: MapViewMode): void {
  browserStorage.setItem(MAP_VIEW_KEY, mode);
}

/** three.js needs WebGL 2; the probe context is released right away. */
export function supportsWebGL(): boolean {
  if (typeof window === 'undefined' || !('WebGL2RenderingContext' in window)) return false;
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}
