import { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import type { Ref } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Spherical, Vector3 } from 'three';
import type { Camera, Fog, PerspectiveCamera } from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useSteering } from '../map/useSteering.js';
import {
  HOME_POSITION,
  HOME_TARGET,
  MAX_TILT,
  MIN_DISTANCE,
  MIN_TILT,
  WORLD_CENTRE,
  clampToWorld,
  farthestFor,
  tiltAt,
  viewDepth,
} from './camera.js';
import { terrainY } from './terrainMesh.js';
import { isPieceWalking, spotOfPiece } from './world/pieceSpots.js';
import type { PieceId } from '../world/mapWorld.js';
import { toMap } from './world.js';

const FOCUS_DISTANCE = 5.5;
/** Wide enough to place the card's province among its neighbours. */
const VISIT_DISTANCE = 9;
const FLIGHT_SECONDS = 0.65;
/** How closely the camera keeps up with whoever it goes with, per second. */
const ESCORT_PULL = 3.2;
/** Under this much movement the escort needs no new frame. */
const STILL = 1e-4;

export interface CameraRigHandle {
  zoom: (factor: number) => void;
  reset: () => void;
  showWorld: () => void;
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

const farthestOf = (camera: Camera) => farthestFor((camera as PerspectiveCamera).aspect);

/** Keeps the orbit target on the map so panning can never lose it. */
function clampTarget(controls: OrbitControls) {
  const { target, object } = controls;
  const clamped = clampToWorld(target, object.position.distanceTo(target), farthestOf(object));
  if (clamped.equals(target)) return;
  object.position.add(clamped.clone().sub(target));
  target.copy(clamped);
}

const offset = new Vector3();
const push = new Vector3();
const orbit = new Spherical();
/** The camera never goes closer to a mountain than this. */
const CLEARANCE = 0.14;

/** Leans the camera as it nears or leaves the ground; what the player tilted by hand stays on top of that. */
function leanWithZoom({ target, object }: OrbitControls, before: number): number {
  orbit.setFromVector3(offset.subVectors(object.position, target));
  const distance = orbit.radius;
  if (Math.abs(distance - before) > before * 1e-4) {
    orbit.phi = MathUtils.clamp(orbit.phi + tiltAt(distance) - tiltAt(before), MIN_TILT, MAX_TILT);
    object.position.copy(target).add(offset.setFromSpherical(orbit));
    object.lookAt(target);
  }
  return distance;
}

/** Keeps the camera over the peaks. */
function clearGround({ target, object }: OrbitControls) {
  const floor = terrainY(...toMap(object.position.x, object.position.z)) + CLEARANCE;
  const short = floor - object.position.y;
  if (short <= 0) return;
  object.position.y += short;
  target.y += short;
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
  focusKey = focus?.toArray().join(','),
  focusDistance = FOCUS_DISTANCE,
  visit,
  visitDistance = VISIT_DISTANCE,
  escorted,
  reducedMotion,
  handle,
}: {
  focus: Vector3 | null;
  /** The camera flies to `focus` whenever this changes; by default, when the place does. */
  focusKey?: string | undefined;
  focusDistance?: number;
  visitDistance?: number;
  /** The piece to go along with, instead of flying ahead to `focus`. */
  escorted?: PieceId | undefined;
  /** Looked at while set; then the camera returns, unless the player has moved it. */
  visit: Vector3 | null;
  reducedMotion: boolean;
  handle: Ref<CameraRigHandle>;
}) {
  const controls = useThree((state) => state.controls) as OrbitControls | null;
  const invalidate = useThree((state) => state.invalidate);
  const canvas = useThree((state) => state.gl.domElement);
  const stage = useMemo(() => ({ current: canvas.parentElement }), [canvas]);
  const flight = useRef<Flight | null>(null);
  const visitedFrom = useRef<Pose | null>(null);
  const escort = useRef<{ piece: PieceId; from: Vector3 } | null>(null);

  const pose = (): Pose => ({
    target: controls!.target.clone(),
    position: controls!.object.position.clone(),
  });

  const fly = (to: Pose) => {
    if (!controls) return;
    escort.current = null;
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
    orbit.setFromVector3(offset.subVectors(controls!.object.position, controls!.target));
    const clamped = MathUtils.clamp(distance, MIN_DISTANCE, farthestOf(controls!.object));
    orbit.phi = MathUtils.clamp(orbit.phi + tiltAt(clamped) - tiltAt(orbit.radius), MIN_TILT, MAX_TILT);
    orbit.radius = clamped;
    return target.clone().add(new Vector3().setFromSpherical(orbit));
  };

  /** Moves along with a piece on its way, coming closer if it is too far to see it walk. */
  const accompany = (orbit: OrbitControls, delta: number) => {
    const { target, object } = orbit;
    const { piece, from } = escort.current!;
    const spot = spotOfPiece(piece);
    const pull = 1 - Math.exp(-ESCORT_PULL * Math.min(delta, 1 / 20));
    if (spot) {
      push.subVectors(spot, from).add(offset.subVectors(spot, target).multiplyScalar(pull));
      from.copy(spot);
      target.add(push);
      object.position.add(push);
      offset.subVectors(object.position, target);
      const distance = offset.length();
      const closer = MathUtils.lerp(distance, Math.min(distance, focusDistance), pull);
      object.position.copy(target).add(offset.setLength(closer));
      orbit.update();
      if (push.length() + distance - closer > STILL) invalidate();
    }
    if (!isPieceWalking(piece)) escort.current = null;
  };

  useSteering(stage, (right, down) => {
    if (!controls) return;
    flight.current = null;
    visitedFrom.current = null;
    escort.current = null;
    const { target, object } = controls;
    offset.subVectors(object.position, target);
    const heading = Math.atan2(offset.x, offset.z);
    push.set(right, 0, down).multiplyScalar(offset.length()).applyAxisAngle(object.up, heading);
    target.add(push);
    object.position.add(push);
    controls.update();
    invalidate();
  });

  useImperativeHandle(handle, () => ({
    zoom: (factor) => {
      if (!controls) return;
      const distance = controls.object.position.distanceTo(controls.target) * factor;
      flyTo(controls.target.clone(), orbitAt(controls.target, distance));
    },
    reset: () => flyTo(HOME_TARGET.clone(), HOME_POSITION.clone()),
    showWorld: () => {
      if (controls) flyTo(WORLD_CENTRE.clone(), orbitAt(WORLD_CENTRE, Infinity));
    },
  }));

  useEffect(() => {
    if (!controls) return;
    const cancel = () => {
      flight.current = null;
      visitedFrom.current = null;
      escort.current = null;
    };
    let distance = controls.object.position.distanceTo(controls.target);
    const clamp = () => {
      // A flight already ends at the tilt of its distance.
      if (flight.current) distance = controls.object.position.distanceTo(controls.target);
      else distance = leanWithZoom(controls, distance);
      clampTarget(controls);
      clearGround(controls);
    };
    controls.addEventListener('start', cancel);
    controls.addEventListener('change', clamp);
    return () => {
      controls.removeEventListener('start', cancel);
      controls.removeEventListener('change', clamp);
    };
  }, [controls]);

  useEffect(() => {
    if (!focus || !controls) return;
    if (escorted === undefined || reducedMotion) return flyTo(focus, orbitAt(focus, focusDistance));
    flight.current = null;
    escort.current = { piece: escorted, from: spotOfPiece(escorted) ?? focus };
    invalidate();
  }, [focusKey, controls]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!controls) return;
    if (visit) {
      visitedFrom.current ??= flight.current?.to ?? pose();
      fly({ target: visit, position: orbitAt(visit, visitDistance) });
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
    if (escort.current && controls) accompany(controls, delta);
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
