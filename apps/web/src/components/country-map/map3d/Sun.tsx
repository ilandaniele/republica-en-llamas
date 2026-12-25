import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import type { DirectionalLight } from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/** North-west, about 42 degrees up: the same sun art/blender/terrain_bake.py lit the ground with. */
const DIRECTION = new Vector3(-7.6, 9, -6.6).normalize();
const SHADOW_MAP = 2048;
/** Shadows cover the ground this far around what the camera looks at, relative to its distance. */
const COVER = 1.25;
/** Camera distances between which the shadows of houses and troops fade: beyond, they are under a pixel. */
const FADE = [13, 8] as const;

/** The sun, with shadows that follow the camera and get sharper as it comes close. */
export function Sun({ shadows, intensity, color }: { shadows: boolean; intensity: number; color: string }) {
  const light = useRef<DirectionalLight>(null);
  const controls = useThree((state) => state.controls) as OrbitControls | null;
  const target = useMemo(() => new Vector3(), []);

  useFrame(({ camera }) => {
    const sun = light.current;
    if (!shadows || !sun || !controls) return;
    const distance = camera.position.distanceTo(controls.target);
    const strength = MathUtils.smoothstep((FADE[0] - distance) / (FADE[0] - FADE[1]), 0, 1);
    sun.shadow.intensity = strength;
    sun.shadow.needsUpdate = strength > 0;
    if (strength === 0) return;
    const reach = distance * COVER;
    // Whole steps of the map keep the edges of the shadows from crawling while the camera moves.
    const step = (reach * 2) / SHADOW_MAP;
    target.copy(controls.target).divideScalar(step).round().multiplyScalar(step);
    sun.target.position.copy(target);
    sun.target.updateMatrixWorld();
    sun.position.copy(target).addScaledVector(DIRECTION, reach * 2);
    const view = sun.shadow.camera;
    if (Math.abs(view.right - reach) < reach * 0.02) return;
    Object.assign(view, {
      left: -reach,
      right: reach,
      top: reach,
      bottom: -reach,
      near: 0.01,
      far: reach * 4,
    });
    view.updateProjectionMatrix();
    sun.shadow.normalBias = step * 1.2;
  });

  return (
    <directionalLight
      ref={light}
      position={DIRECTION.clone().multiplyScalar(14)}
      intensity={intensity}
      color={color}
      castShadow={shadows}
      shadow-mapSize={[SHADOW_MAP, SHADOW_MAP]}
      shadow-autoUpdate={false}
      shadow-bias={-0.0004}
    />
  );
}
