import { Vector3 } from 'three';
import type { BufferGeometry, Camera, Mesh } from 'three';
import { FULL_DETAIL } from './crowdPlan.js';
import type { MapModelName, MapModels } from './models.js';

const at = new Vector3();

/** The version of a model to draw: its smallest parts only count while the camera is close to it. */
export function detailFor(mesh: Mesh, camera: Camera, models: MapModels, name: MapModelName): BufferGeometry {
  const isClose = mesh.getWorldPosition(at).distanceTo(camera.position) < FULL_DETAIL;
  return (isClose ? models.geometry : models.light)[name];
}
