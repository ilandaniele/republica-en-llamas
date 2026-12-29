import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import type { DirectionalLight } from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SUN_DIRECTION, SUN_NAME } from './graphics/sky.js';

const SHADOW_MAP = 2048;
/** How far the edge of a shadow spreads, in texels. */
const SOFTNESS = 2.6;
/** Shadows cover the ground this far around what the camera looks at, relative to its distance. */
const COVER = 1.25;
/** The shadows are drawn again when the camera crosses one of these steps, and not in every frame. */
const ZOOM_STEP = 1.2;
const STRIDE = 0.125;
/** Seconds they last while the camera stays, for what moves on the map. */
const STALE = 0.2;
/** Camera distances between which the shadows of houses and troops fade: beyond, they are under a pixel. */
const FADE = [26, 18] as const;

/** The sun, with shadows that follow the camera and get sharper as it comes close. */
export function Sun({ shadows, intensity, color }: { shadows: boolean; intensity: number; color: string }) {
  const light = useRef<DirectionalLight>(null);
  const controls = useThree((state) => state.controls) as OrbitControls | null;
  const target = useMemo(() => new Vector3(), []);

  const drawn = useRef({ view: '', at: 0 });

  useFrame(({ camera, clock }) => {
    const sun = light.current;
    if (!shadows || !sun || !controls) return;
    const distance = camera.position.distanceTo(controls.target);
    const strength = MathUtils.smoothstep((FADE[0] - distance) / (FADE[0] - FADE[1]), 0, 1);
    sun.shadow.intensity = strength;
    if (strength === 0) return;
    const reach = COVER * ZOOM_STEP ** Math.ceil(Math.log(distance) / Math.log(ZOOM_STEP));
    const stride = reach * STRIDE;
    target.copy(controls.target).divideScalar(stride).round().multiplyScalar(stride);
    const view = [reach, target.x, target.z].join();
    const last = drawn.current;
    if (view === last.view && clock.elapsedTime - last.at < STALE) return;
    drawn.current = { view, at: clock.elapsedTime };
    sun.shadow.needsUpdate = true;
    if (view === last.view) return;
    sun.target.position.copy(target);
    sun.target.updateMatrixWorld();
    sun.position.copy(target).addScaledVector(SUN_DIRECTION, reach * 2);
    Object.assign(sun.shadow.camera, {
      left: -reach,
      right: reach,
      top: reach,
      bottom: -reach,
      near: 0.01,
      far: reach * 4,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = ((reach * 2) / SHADOW_MAP) * 1.2;
  });

  return (
    <directionalLight
      ref={light}
      name={SUN_NAME}
      position={SUN_DIRECTION.clone().multiplyScalar(14)}
      intensity={intensity}
      color={color}
      castShadow={shadows}
      shadow-mapSize={[SHADOW_MAP, SHADOW_MAP]}
      shadow-autoUpdate={false}
      shadow-bias={-0.0004}
      shadow-radius={SOFTNESS}
    />
  );
}
