import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import type { ComponentRef, Ref } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { MathUtils, Spherical } from 'three';
import type { PerspectiveCamera } from 'three';
import { HOME_DISTANCE, HOME_VIEW, MAX_DISTANCE, MIN_DISTANCE, fitLens, toSphere } from './globeMath.js';
import type { Place } from './globeMath.js';

export interface GlobeRigHandle {
  zoom: (factor: number) => void;
  reset: () => void;
}

/** How fast the globe closes in on where it is going, per second. */
const PULL = 6.5;
const ARRIVED = 0.0008;
const POLE_MARGIN = 0.3;

const orbit = new Spherical();

/** The short way round from one angle to another. */
const turn = (from: number, to: number) =>
  MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI;

function aimAt(place: Place, radius: number): Spherical {
  const goal = new Spherical().setFromVector3(toSphere(place));
  goal.phi = MathUtils.clamp(goal.phi, POLE_MARGIN, Math.PI - POLE_MARGIN);
  goal.radius = radius;
  return goal;
}

/** Turning, zooming and flying to a country; a new order or the player's hand takes over from where it is. */
export function GlobeRig({
  focus,
  reducedMotion,
  handle,
}: {
  focus: Place | null;
  reducedMotion: boolean;
  handle: Ref<GlobeRigHandle>;
}) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const goal = useRef<Spherical | null>(null);

  useLayoutEffect(() => {
    fitLens(camera, size.width, size.height);
    invalidate();
  }, [camera, size, invalidate]);

  const flyTo = (next: Spherical) => {
    goal.current = next;
    invalidate();
  };
  const distance = () => goal.current?.radius ?? camera.position.length();

  useImperativeHandle(handle, () => ({
    zoom: (factor) => {
      const next = goal.current ?? new Spherical().setFromVector3(camera.position);
      next.radius = MathUtils.clamp(distance() * factor, MIN_DISTANCE, MAX_DISTANCE);
      flyTo(next);
    },
    reset: () => flyTo(aimAt(HOME_VIEW, HOME_DISTANCE)),
  }));

  useEffect(() => {
    if (focus) flyTo(aimAt(focus, distance()));
  }, [focus]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    const next = goal.current;
    if (!next || !controls.current) return;
    orbit.setFromVector3(camera.position);
    const step = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 1 / 30) * PULL);
    const away = {
      theta: turn(orbit.theta, next.theta),
      phi: next.phi - orbit.phi,
      radius: next.radius - orbit.radius,
    };
    orbit.theta += away.theta * step;
    orbit.phi += away.phi * step;
    orbit.radius += away.radius * step;
    camera.position.setFromSpherical(orbit);
    controls.current.update();
    if (step === 1 || Math.abs(away.theta) + Math.abs(away.phi) + Math.abs(away.radius) < ARRIVED)
      goal.current = null;
    invalidate();
  });

  /** The ground follows the finger at any distance. */
  const followFinger = () => {
    const lens = Math.tan(MathUtils.degToRad(camera.fov) / 2);
    controls.current!.rotateSpeed = ((camera.position.length() - 1) * lens) / Math.PI;
  };

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      enableDamping={!reducedMotion}
      dampingFactor={0.09}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      minPolarAngle={POLE_MARGIN}
      maxPolarAngle={Math.PI - POLE_MARGIN}
      zoomSpeed={1.2}
      onStart={() => {
        goal.current = null;
        followFinger();
      }}
    />
  );
}
