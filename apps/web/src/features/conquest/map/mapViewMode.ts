import { browserStorage } from '../../../lib/browserStorage.js';

export type MapViewMode = '2d' | '3d';

export const MAP_VIEW_KEY = 'conquest.mapView.v1';

/** A slow software renderer or a data-saving connection should not start on the heavy view. */
function suits3d(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !connection?.saveData && supportsWebGL({ failIfMajorPerformanceCaveat: true });
}

/** What the player chose before; the first time, 3D where the device draws it well. */
export function loadMapViewMode(): MapViewMode {
  const saved = browserStorage.getItem(MAP_VIEW_KEY);
  if (saved === '2d' || saved === '3d') return saved;
  return suits3d() ? '3d' : '2d';
}

export function saveMapViewMode(mode: MapViewMode): void {
  browserStorage.setItem(MAP_VIEW_KEY, mode);
}

/** three.js needs WebGL 2; the probe context is released right away. */
export function supportsWebGL(options?: WebGLContextAttributes): boolean {
  if (typeof window === 'undefined' || !('WebGL2RenderingContext' in window)) return false;
  try {
    const context = document.createElement('canvas').getContext('webgl2', options);
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}
