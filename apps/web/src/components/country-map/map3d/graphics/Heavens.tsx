import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BackSide,
  DoubleSide,
  LessEqualDepth,
  MathUtils,
  PlaneGeometry,
  ShaderMaterial,
  SphereGeometry,
  UniformsLib,
  UniformsUtils,
  Vector3,
} from 'three';
import type { Mesh } from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useDisposable } from '../resources.js';
import { CLOUD_HEIGHT, SKY } from './sky.js';
import { BACKDROP_FRAGMENT, BACKDROP_VERTEX, CLOUD_FRAGMENT, CLOUD_VERTEX } from './skyShaders.js';

const CLOUD_SPAN = 120;
/** The camera crosses the clouds: they fade this close to it. */
const CROSSING = [0.3, 2.2] as const;
/** From these distances up the map becomes the world, too large for clouds of this size. */
const LEAVING = [26, 40] as const;

const AFTER_LAND = 2;
const OVER_ALL = 3;

/** The sky behind the map. */
function Backdrop() {
  const geometry = useDisposable(useMemo(() => new SphereGeometry(1, 24, 16), []));
  const material = useDisposable(
    useMemo(
      () =>
        new ShaderMaterial({
          vertexShader: BACKDROP_VERTEX,
          fragmentShader: BACKDROP_FRAGMENT,
          uniforms: { ...UniformsUtils.clone(UniformsLib.fog), ...SKY },
          fog: true,
          side: BackSide,
          depthWrite: false,
          depthFunc: LessEqualDepth,
        }),
      [],
    ),
  );
  return (
    <mesh
      geometry={geometry}
      material={material}
      renderOrder={AFTER_LAND}
      frustumCulled={false}
      raycast={() => null}
    />
  );
}

/** Drifting clouds that frame the map and never cover what the player looks at. */
function Clouds() {
  const mesh = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null);
  const geometry = useDisposable(
    useMemo(() => new PlaneGeometry(CLOUD_SPAN, CLOUD_SPAN).rotateX(-Math.PI / 2), []),
  );
  const material = useDisposable(
    useMemo(
      () =>
        new ShaderMaterial({
          vertexShader: CLOUD_VERTEX,
          fragmentShader: CLOUD_FRAGMENT,
          uniforms: {
            ...SKY,
            uFocus: { value: new Vector3() },
            uOpening: { value: 1 },
            uPresence: { value: 1 },
          },
          side: DoubleSide,
          transparent: true,
          depthWrite: false,
        }),
      [],
    ),
  );
  useFrame(({ camera, controls }) => {
    if (!mesh.current || !controls) return;
    const { target } = controls as unknown as OrbitControls;
    const distance = camera.position.distanceTo(target);
    const { smoothstep } = MathUtils;
    const presence =
      smoothstep(Math.abs(camera.position.y - CLOUD_HEIGHT), ...CROSSING) *
      (1 - smoothstep(distance, ...LEAVING));
    mesh.current.visible = presence > 0;
    mesh.current.position.set(camera.position.x, CLOUD_HEIGHT, camera.position.z);
    const { uFocus, uOpening, uPresence } = mesh.current.material.uniforms;
    uFocus!.value.copy(target);
    uOpening!.value = distance;
    uPresence!.value = presence;
  });
  return (
    <mesh ref={mesh} geometry={geometry} material={material} renderOrder={OVER_ALL} raycast={() => null} />
  );
}

/** What is above the map: the sky at the horizon and the clouds. */
export function Heavens() {
  return (
    <>
      <Backdrop />
      <Clouds />
    </>
  );
}
