import { BufferGeometry, Float32BufferAttribute, QuadraticBezierCurve3, Vector3 } from 'three';
import { anchor3d } from './anchors.js';
import { SELECTED_LIFT } from './geometry.js';
import { groundAt } from './ground.js';

export const ROUTE_SEGMENTS = 64;
const ENDPOINT_INSET = 0.14;
const HALF_WIDTH = 0.022;
/** Routes bend sideways like a road instead of going straight over the provinces. */
const BEND = 0.18;
/** Clears the ground between two points of the route. */
const ROUTE_LIFT = 0.008;

/** The way an army marches from one province to another, lying on the ground. */
export interface MarchRoute {
  /** The ground under a place along the route, from 0 to 1, and which way is up there. */
  at: (t: number) => { point: Vector3; normal: Vector3 };
}

export function marchRoute(fromId: string, toId: string, selected: string | null): MarchRoute {
  const from = anchor3d(fromId, 0);
  const to = anchor3d(toId, 0);
  const start = from.clone().lerp(to, ENDPOINT_INSET);
  const end = from.clone().lerp(to, 1 - ENDPOINT_INSET);
  const side = new Vector3(end.z - start.z, 0, start.x - end.x).normalize();
  const middle = start
    .clone()
    .lerp(end, 0.5)
    .addScaledVector(side, start.distanceTo(end) * BEND);
  const curve = new QuadraticBezierCurve3(start, middle, end);
  return {
    at: (t) => {
      const point = curve.getPoint(t);
      const { y, normal, province } = groundAt(point.x, point.z);
      const lift = province !== null && province === selected ? SELECTED_LIFT : 0;
      return { point: point.setY(y + lift + ROUTE_LIFT), normal };
    },
  };
}

/** A flat band along the route, `ROUTE_SEGMENTS` quads long, that vehicles can drive on. */
export function routeRibbon(route: MarchRoute): BufferGeometry {
  const positions: number[] = [];
  const indexes: number[] = [];
  for (let i = 0; i <= ROUTE_SEGMENTS; i++) {
    const { point, normal } = route.at(i / ROUTE_SEGMENTS);
    const ahead = route.at(Math.min(1, (i + 1) / ROUTE_SEGMENTS)).point;
    const behind = route.at(Math.max(0, (i - 1) / ROUTE_SEGMENTS)).point;
    const across = ahead.sub(behind).cross(normal).normalize().multiplyScalar(HALF_WIDTH);
    positions.push(...point.clone().sub(across).toArray(), ...point.clone().add(across).toArray());
    if (i < ROUTE_SEGMENTS) {
      const left = i * 2;
      indexes.push(left, left + 1, left + 2, left + 1, left + 3, left + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indexes);
  return geometry;
}
