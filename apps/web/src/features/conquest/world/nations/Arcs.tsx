import { useMemo } from 'react';
import { CatmullRomCurve3, TubeGeometry } from 'three';
import type { BufferGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useDisposable } from '../../../../components/country-map/map3d/resources.js';
import { BUENOS_AIRES, PIN_RADIUS, toSphere } from './globeMath.js';
import type { Place } from './globeMath.js';

const THICKNESS = 0.0034;
const STEPS = 48;
const DASHES = 11;

/** The shortest way over the globe, higher the farther it goes. */
function flightPath(to: Place): (t: number) => Vector3 {
  const start = toSphere(BUENOS_AIRES);
  const end = toSphere(to);
  const angle = start.angleTo(end);
  const lift = 0.03 + angle * 0.13;
  return (t) =>
    start
      .clone()
      .multiplyScalar(Math.sin((1 - t) * angle))
      .addScaledVector(end, Math.sin(t * angle))
      .normalize()
      .multiplyScalar(PIN_RADIUS + Math.sin(Math.PI * t) * lift);
}

function tube(path: (t: number) => Vector3, from: number, to: number, steps: number): BufferGeometry {
  const points = Array.from({ length: steps + 1 }, (_, i) => path(from + ((to - from) * i) / steps));
  return new TubeGeometry(new CatmullRomCurve3(points), steps, THICKNESS, 6);
}

function arcParts(to: Place, isDashed: boolean): BufferGeometry[] {
  const path = flightPath(to);
  if (!isDashed) return [tube(path, 0, 1, STEPS)];
  return Array.from({ length: DASHES }, (_, i) => tube(path, i / DASHES, (i + 0.55) / DASHES, 5));
}

function createArcs(places: readonly Place[], isDashed: boolean): BufferGeometry {
  const parts = places.flatMap((place) => arcParts(place, isDashed));
  const merged = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return merged;
}

/** Lines from Buenos Aires to some countries, in one draw call. */
export function Arcs(props: { places: readonly Place[]; color: string; isDashed?: boolean }) {
  return props.places.length ? <DrawnArcs {...props} /> : null;
}

function DrawnArcs({
  places,
  color,
  isDashed = false,
}: {
  places: readonly Place[];
  color: string;
  isDashed?: boolean;
}) {
  const geometry = useDisposable(useMemo(() => createArcs(places, isDashed), [places, isDashed]));
  return (
    <mesh geometry={geometry} renderOrder={1}>
      <meshBasicMaterial color={color} transparent opacity={0.92} />
    </mesh>
  );
}
