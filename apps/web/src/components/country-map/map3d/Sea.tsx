import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import type { Mesh } from 'three';
import { project } from '../map/geography.js';
import { SEA_VERTEX, seaFragment } from './graphics/seaShader.js';
import type { Quality } from './graphics/quality.js';
import { SKY } from './graphics/sky.js';
import { NO_MIRROR, WaterMirror } from './graphics/mirror.js';
import { useDisposable } from './resources.js';
import type { ReliefUniforms } from './relief.js';
import { toWorld } from './world.js';

/** Where the map fades out: sunlit haze over the sea. */
export const HAZE = '#8fb3c8';
const SEA_SIZE = 1200;
/** The Río de la Plata, from the delta of the Paraná to the line between Punta del Este and Punta Rasa. */
const ESTUARY = {
  head: toWorld(...project(-58.5, -34.1)),
  mouth: toWorld(...project(-55.0, -35.9)),
  halfWidth: 0.95,
};

/** Ocean plane: deep water, a lighter continental shelf, waves that mirror the coast and catch the sun, and surf. */
export function Sea({ relief, quality }: { relief: ReliefUniforms; quality: Quality }) {
  const mesh = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null);
  const isFine = quality === 'high';
  const mirror = useMemo(() => (isFine ? new WaterMirror() : null), [isFine]);
  useEffect(() => () => mirror?.dispose(), [mirror]);
  const geometry = useDisposable(
    useMemo(() => new PlaneGeometry(SEA_SIZE, SEA_SIZE).rotateX(-Math.PI / 2), []),
  );
  const material = useDisposable(
    useMemo(
      () =>
        new ShaderMaterial({
          vertexShader: SEA_VERTEX,
          fragmentShader: seaFragment(ESTUARY),
          defines: isFine ? { FINE_WATER: '' } : {},
          fog: true,
          // The land leans on a polygon offset too: from afar it is more than the coast's height.
          polygonOffset: true,
          polygonOffsetFactor: 3,
          polygonOffsetUnits: 3,
          uniforms: {
            ...UniformsUtils.clone(UniformsLib.fog),
            ...SKY,
            ...(mirror?.uniforms ?? NO_MIRROR),
            uRelief: relief.uRelief,
            uReliefRect: relief.uReliefRect,
            uFrost: relief.uFrost,
            uDeep: { value: new Color('#0f3853') },
            uShelf: { value: new Color('#1d6076') },
            uCoast: { value: new Color('#4fa09f') },
            uSilt: { value: new Color('#8d7a58') },
            uFoam: { value: new Color('#e6eeee') },
          },
        }),
      [relief, isFine, mirror],
    ),
  );
  useFrame(({ gl, scene, camera, clock }) => {
    if (mesh.current) mirror?.draw(gl, scene, camera, mesh.current, clock.elapsedTime);
  });
  // After the land, which hides most of it: water nobody sees costs nothing.
  return <mesh ref={mesh} geometry={geometry} material={material} renderOrder={1} />;
}
