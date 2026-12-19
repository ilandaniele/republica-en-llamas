import { useEffect, useImperativeHandle, useRef } from 'react';
import type { Ref } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { HOME_POSITION, HOME_TARGET, MAX_DISTANCE, MIN_DISTANCE } from './camera.js';
import { MAP_HALF_DEPTH, MAP_HALF_WIDTH } from './geometry.js';

const FOCUS_DISTANCE = 5.5;
const FLIGHT_SECONDS = 0.65;

export interface CameraRigHandle {
  zoom: (factor: number) => void;
  reset: () => void;
}

interface Flight {
  fromTarget: Vector3;
  fromPosition: Vector3;
  toTarget: Vector3;
  toPosition: Vector3;
  t: number;
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Keeps the orbit target over the map so panning can never lose the country. */
function clampTarget(controls: OrbitControls) {
  const { target, object } = controls;
  const clamped = new Vector3(
    MathUtils.clamp(target.x, -MAP_HALF_WIDTH, MAP_HALF_WIDTH),
    target.y,
    MathUtils.clamp(target.z, -MAP_HALF_DEPTH, MAP_HALF_DEPTH),
  );
  if (clamped.equals(target)) return;
  object.position.add(clamped.clone().sub(target));
  target.copy(clamped);
}

export function CameraRig({
  focus,
  reducedMotion,
  handle,
}: {
  focus: Vector3 | null;
  reducedMotion: boolean;
  handle: Ref<CameraRigHandle>;
}) {
  const controls = useThree((state) => state.controls) as OrbitControls | null;
  const invalidate = useThree((state) => state.invalidate);
  const flight = useRef<Flight | null>(null);

  const flyTo = (toTarget: Vector3, toPosition: Vector3) => {
    if (!controls) return;
    if (reducedMotion) {
      controls.target.copy(toTarget);
      controls.object.position.copy(toPosition);
      controls.update();
    } else {
      flight.current = {
        fromTarget: controls.target.clone(),
        fromPosition: controls.object.position.clone(),
        toTarget,
        toPosition,
        t: 0,
      };
    }
    invalidate();
  };

  const orbitAt = (target: Vector3, distance: number) => {
    const direction = controls!.object.position.clone().sub(controls!.target).normalize();
    const clamped = MathUtils.clamp(distance, MIN_DISTANCE, MAX_DISTANCE);
    return target.clone().addScaledVector(direction, clamped);
  };

  useImperativeHandle(handle, () => ({
    zoom: (factor) => {
      if (!controls) return;
      const distance = controls.object.position.distanceTo(controls.target) * factor;
      flyTo(controls.target.clone(), orbitAt(controls.target, distance));
    },
    reset: () => flyTo(HOME_TARGET.clone(), HOME_POSITION.clone()),
  }));

  useEffect(() => {
    if (!controls) return;
    const cancel = () => (flight.current = null);
    const clamp = () => clampTarget(controls);
    controls.addEventListener('start', cancel);
    controls.addEventListener('change', clamp);
    return () => {
      controls.removeEventListener('start', cancel);
      controls.removeEventListener('change', clamp);
    };
  }, [controls]);

  const focusKey = focus?.toArray().join(',');
  useEffect(() => {
    if (focus && controls) flyTo(focus, orbitAt(focus, FOCUS_DISTANCE));
  }, [focusKey, controls]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    const current = flight.current;
    if (!current || !controls) return;
    current.t = Math.min(1, current.t + Math.min(delta, 1 / 30) / FLIGHT_SECONDS);
    const k = easeInOutCubic(current.t);
    controls.target.lerpVectors(current.fromTarget, current.toTarget, k);
    controls.object.position.lerpVectors(current.fromPosition, current.toPosition, k);
    controls.update();
    if (current.t < 1) invalidate();
    else flight.current = null;
  });

  return null;
}
