import { useEffect, useImperativeHandle, useRef } from 'react';
import type { Ref } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils } from 'three';
import type { Fog, PerspectiveCamera, Vector3 } from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  HOME_POSITION,
  HOME_TARGET,
  MAX_DISTANCE,
  MIN_DISTANCE,
  clampToContinent,
  viewDepth,
} from './camera.js';

const FOCUS_DISTANCE = 5.5;
/** Wide enough to place the card's province among its neighbours. */
const VISIT_DISTANCE = 9;
const FLIGHT_SECONDS = 0.65;

export interface CameraRigHandle {
  zoom: (factor: number) => void;
  reset: () => void;
}

interface Pose {
  target: Vector3;
  position: Vector3;
}

interface Flight {
  from: Pose;
  to: Pose;
  t: number;
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Keeps the orbit target over the continent so panning can never lose the map. */
function clampTarget(controls: OrbitControls) {
  const { target, object } = controls;
  const clamped = clampToContinent(target, object.position.distanceTo(target));
  if (clamped.equals(target)) return;
  object.position.add(clamped.clone().sub(target));
  target.copy(clamped);
}

/** Relative change of the near plane worth a new projection. */
const DEPTH_STEP = 0.05;

function fitDepth(camera: PerspectiveCamera, fog: Fog | null, distance: number) {
  const { near, fogNear, fogFar } = viewDepth(distance);
  if (Math.abs(camera.near - near) < DEPTH_STEP * near) return;
  camera.near = near;
  camera.updateProjectionMatrix();
  if (fog) Object.assign(fog, { near: fogNear, far: fogFar });
}

export function CameraRig({
  focus,
  visit,
  reducedMotion,
  handle,
}: {
  focus: Vector3 | null;
  /** Looked at while set; then the camera returns, unless the player has moved it. */
  visit: Vector3 | null;
  reducedMotion: boolean;
  handle: Ref<CameraRigHandle>;
}) {
  const controls = useThree((state) => state.controls) as OrbitControls | null;
  const invalidate = useThree((state) => state.invalidate);
  const flight = useRef<Flight | null>(null);
  const visitedFrom = useRef<Pose | null>(null);

  const pose = (): Pose => ({
    target: controls!.target.clone(),
    position: controls!.object.position.clone(),
  });

  const fly = (to: Pose) => {
    if (!controls) return;
    if (reducedMotion) {
      controls.target.copy(to.target);
      controls.object.position.copy(to.position);
      controls.update();
    } else flight.current = { from: pose(), to, t: 0 };
    invalidate();
  };

  const flyTo = (target: Vector3, position: Vector3) => {
    visitedFrom.current = null;
    fly({ target, position });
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
    const cancel = () => {
      flight.current = null;
      visitedFrom.current = null;
    };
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

  useEffect(() => {
    if (!controls) return;
    if (visit) {
      visitedFrom.current ??= flight.current?.to ?? pose();
      fly({ target: visit, position: orbitAt(visit, VISIT_DISTANCE) });
    } else if (visitedFrom.current) {
      fly(visitedFrom.current);
      visitedFrom.current = null;
    }
  }, [visit, controls]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame(({ camera, scene }, delta) => {
    if (controls) {
      const distance = camera.position.distanceTo(controls.target);
      fitDepth(camera as PerspectiveCamera, scene.fog as Fog | null, distance);
    }
    const current = flight.current;
    if (!current || !controls) return;
    current.t = Math.min(1, current.t + Math.min(delta, 1 / 30) / FLIGHT_SECONDS);
    const k = easeInOutCubic(current.t);
    controls.target.lerpVectors(current.from.target, current.to.target, k);
    controls.object.position.lerpVectors(current.from.position, current.to.position, k);
    controls.update();
    if (current.t < 1) invalidate();
    else flight.current = null;
  });

  return null;
}
