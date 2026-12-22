import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import type { Mesh } from 'three';
import { useDisposable } from './resources.js';
import { RELIEF_VERTEX } from './relief.js';
import type { ReliefUniforms } from './relief.js';

export const SEA_DEEP = '#061322';
const SEA_SIZE = 360;
/** Water drifts at a calm 20 fps; nothing else needs continuous frames. */
const WATER_FRAME_MS = 50;

const VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
${RELIEF_VERTEX}
varying vec2 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xz;
  vReliefUv = reliefUv(world);
  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
uniform sampler2D uRelief;
uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uShelf;
uniform vec3 uCoast;
uniform vec3 uFoam;
varying vec2 vReliefUv;
varying vec2 vWorld;
void main() {
  bool inside = all(greaterThanEqual(vReliefUv, vec2(0.0))) && all(lessThanEqual(vReliefUv, vec2(1.0)));
  float coast = inside ? texture2D(uRelief, vReliefUv).b * 255.0 : 255.0;
  vec3 water = mix(uCoast, uShelf, smoothstep(0.0, 6.0, coast));
  water = mix(water, uDeep, smoothstep(7.0, 50.0, coast));
  float swell = sin(vWorld.x * 7.0 + uTime * 0.6) * sin(vWorld.y * 5.0 - uTime * 0.45);
  water *= 1.0 + swell * 0.035 * (1.0 - smoothstep(10.0, 60.0, coast));
  float surf = 0.5 + 0.5 * sin(coast * 1.6 - uTime * 1.3);
  float foam = (1.0 - smoothstep(0.4, 2.6, coast)) * (0.45 + 0.35 * surf);
  gl_FragColor = vec4(mix(water, uFoam, foam), 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

/** Ocean plane: deep water, a lighter continental shelf and soft surf along every coast. */
export function Sea({ relief, reducedMotion }: { relief: ReliefUniforms; reducedMotion: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  const mesh = useRef<Mesh<PlaneGeometry, ShaderMaterial>>(null);
  const geometry = useDisposable(
    useMemo(() => new PlaneGeometry(SEA_SIZE, SEA_SIZE).rotateX(-Math.PI / 2), []),
  );
  const material = useDisposable(
    useMemo(
      () =>
        new ShaderMaterial({
          vertexShader: VERTEX,
          fragmentShader: FRAGMENT,
          fog: true,
          // The land leans on a polygon offset too: from afar it is more than the coast's height.
          polygonOffset: true,
          polygonOffsetFactor: 3,
          polygonOffsetUnits: 3,
          uniforms: {
            ...UniformsUtils.clone(UniformsLib.fog),
            uRelief: relief.uRelief,
            uReliefRect: relief.uReliefRect,
            uTime: { value: 0 },
            uDeep: { value: new Color(SEA_DEEP) },
            uShelf: { value: new Color('#103552') },
            uCoast: { value: new Color('#2b6688') },
            uFoam: { value: new Color('#bcd9e8') },
          },
        }),
      [relief],
    ),
  );

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(invalidate, WATER_FRAME_MS);
    return () => clearInterval(timer);
  }, [reducedMotion, invalidate]);

  useFrame((_, delta) => {
    if (!reducedMotion && mesh.current) mesh.current.material.uniforms.uTime!.value += Math.min(delta, 0.1);
  });

  return <mesh ref={mesh} geometry={geometry} material={material} renderOrder={-1} />;
}
