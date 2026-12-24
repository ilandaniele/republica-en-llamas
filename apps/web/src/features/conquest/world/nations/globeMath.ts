import type { Matrix4, PerspectiveCamera } from 'three';
import { MathUtils, Vector3 } from 'three';

export interface Place {
  lon: number;
  lat: number;
}

export const BUENOS_AIRES: Place = { lon: -58.4, lat: -34.6 };
/** The whole of South America, with Argentina in the lower half. */
export const HOME_VIEW: Place = { lon: -60, lat: -22 };

export const HOME_DISTANCE = 3.4;
export const MIN_DISTANCE = 2.05;
export const MAX_DISTANCE = 4.2;
/** Radius of the pins and labels, a little above the ground. */
export const PIN_RADIUS = 1.004;

/** A point of the sphere, matching how the texture wraps around three.js spheres. */
export function toSphere({ lon, lat }: Place, radius = 1, out = new Vector3()): Vector3 {
  const phi = MathUtils.degToRad(lon + 180);
  const theta = MathUtils.degToRad(90 - lat);
  return out.set(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/** The widest the globe gets in its box: it may run past the top and bottom of a wide, low one. */
export const globeDiameter = (width: number, height: number): number => Math.min(width * 0.9, height * 1.24);

/** Fits the globe to its box by the lens, so that distances mean the same on every screen. */
export function fitLens(camera: PerspectiveCamera, width: number, height: number): void {
  const reach = Math.tan(Math.asin(1 / HOME_DISTANCE));
  const half = (reach * height) / globeDiameter(width, height);
  camera.aspect = width / height;
  camera.fov = MathUtils.radToDeg(2 * Math.atan(half));
  camera.updateProjectionMatrix();
}

/** World units that one screen pixel covers on the nearest point of the globe. */
export function unitsPerPixel(camera: PerspectiveCamera, height: number): number {
  const lens = Math.tan(MathUtils.degToRad(camera.fov) / 2);
  return (2 * lens * (camera.position.length() - 1)) / height;
}

/** Pins shrink a little on a small globe and grow a little when the player comes closer. */
export function pinScale(camera: PerspectiveCamera, width: number, height: number): number {
  const byScreen = MathUtils.clamp(globeDiameter(width, height) / 560, 0.72, 1);
  const byZoom = MathUtils.mapLinear(camera.position.length(), MIN_DISTANCE, HOME_DISTANCE, 1.5, 1);
  return unitsPerPixel(camera, height) * byScreen * byZoom;
}

const UP = new Vector3(0, 1, 0);
const normal = new Vector3();
const east = new Vector3();
const north = new Vector3();
const scale = new Vector3();

/** Lays a flat shape on the ground, with its top to the north. */
export function layFlat(matrix: Matrix4, place: Place, size: number): Matrix4 {
  toSphere(place, 1, normal);
  east.crossVectors(UP, normal).normalize();
  north.crossVectors(normal, east);
  return matrix
    .makeBasis(east, north, normal)
    .scale(scale.setScalar(size))
    .setPosition(normal.multiplyScalar(PIN_RADIUS));
}

const projected = new Vector3();

/** Where a place falls on the screen, or null when it is on the far side of the globe. */
export function onScreen(place: Place, camera: PerspectiveCamera, width: number, height: number) {
  toSphere(place, PIN_RADIUS, projected);
  if (projected.dot(camera.position) < 1.02) return null;
  projected.project(camera);
  return { x: ((projected.x + 1) / 2) * width, y: ((1 - projected.y) / 2) * height };
}
