import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';
import type { Mesh } from 'three';
import { project } from '../map/geography.js';
import { useDisposable } from './resources.js';
import { RELIEF_VERTEX } from './relief.js';
import type { ReliefUniforms } from './relief.js';
import { toWorld } from './world.js';

/** Where the map fades out: sunlit haze over the sea. */
export const HAZE = '#7d9db0';
const SEA_SIZE = 360;
/** The muddy water of the Río de la Plata, in world x and z. */
const ESTUARY = toWorld(...project(-57.3, -35));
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
#define SUN normalize(vec3(-7.6, 9.0, -6.6))
#define ESTUARY vec2(${ESTUARY.map((value) => value.toFixed(3)).join(', ')})
uniform sampler2D uRelief;
uniform float uTime;
uniform float uFrost;
uniform vec3 uDeep;
uniform vec3 uShelf;
uniform vec3 uCoast;
uniform vec3 uSilt;
uniform vec3 uFoam;
varying vec2 vReliefUv;
varying vec2 vWorld;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x), mix(hash(cell + vec2(0.0, 1.0)), hash(cell + 1.0), f.x), f.y);
}

/** Height of the water: long swell and two trains of waves that cross it. */
float waves(vec2 p) {
  float t = uTime * 0.35;
  return noise(p * 2.3 + vec2(t, t * 0.6)) * 0.55 + noise(p * 6.1 - vec2(t * 1.1, t * 0.4)) * 0.3 + noise(p * 15.0 + vec2(-t, t * 1.7)) * 0.15;
}

void main() {
  bool inside = all(greaterThanEqual(vReliefUv, vec2(0.0))) && all(lessThanEqual(vReliefUv, vec2(1.0)));
  float coast = inside ? texture2D(uRelief, vReliefUv).b * 255.0 : 255.0;
  float drift = noise(vWorld * 0.7) * 0.6 + noise(vWorld * 2.1) * 0.4;
  float depth = coast + (drift - 0.5) * 16.0 * smoothstep(1.0, 12.0, coast);
  vec3 water = mix(uCoast, uShelf, smoothstep(0.0, 9.0, depth));
  water = mix(water, uDeep, smoothstep(9.0, 70.0, depth));
  water *= 0.92 + drift * 0.18;
  vec2 river = (vWorld - ESTUARY) * mat2(0.86, 0.5, -0.5, 0.86) / vec2(1.55, 0.62);
  water = mix(water, uSilt, 0.72 * (1.0 - smoothstep(0.45, 1.25, length(river) + (drift - 0.5) * 0.5)));
  vec3 eye = cameraPosition - vec3(vWorld.x, 0.0, vWorld.y);
  float away = length(eye);
  float near = 1.0 - smoothstep(10.0, 34.0, away);
  const float STEP = 0.03;
  float here = waves(vWorld);
  vec2 lean = vec2(here - waves(vWorld + vec2(STEP, 0.0)), here - waves(vWorld + vec2(0.0, STEP)));
  vec3 normal = normalize(vec3(lean.x * 2.2 * near, 1.0, lean.y * 2.2 * near));
  vec3 toEye = eye / away;
  float glance = pow(1.0 - max(dot(normal, toEye), 0.0), 4.0);
  water = mix(water, vec3(0.42, 0.56, 0.66), glance * 0.55);
  water *= 0.82 + 0.3 * max(dot(normal, SUN), 0.0);
  water += vec3(1.0, 0.92, 0.76) * pow(max(dot(normal, normalize(SUN + toEye)), 0.0), 220.0) * 0.24 * near;
  float ragged = noise(vWorld * 26.0) * 0.8 + noise(vWorld * 60.0 + uTime * 0.2) * 0.4;
  float surf = 0.5 + 0.5 * sin(coast * 2.4 - uTime * 1.1 + ragged * 2.5);
  float foam = (1.0 - smoothstep(0.2, 2.2, coast + ragged * 0.9)) * (0.25 + 0.4 * surf);
  water = mix(water, uFoam, foam);
  water = mix(water, vec3(0.86, 0.94, 1.0) * dot(water, vec3(0.3, 0.59, 0.11)), uFrost);
  gl_FragColor = vec4(water, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

/** Ocean plane: deep water, a lighter continental shelf, waves that catch the sun and surf on every coast. */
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
            uFrost: relief.uFrost,
            uTime: { value: 0 },
            uDeep: { value: new Color('#123c5a') },
            uShelf: { value: new Color('#1f5f78') },
            uCoast: { value: new Color('#4b9299') },
            uSilt: { value: new Color('#6f7059') },
            uFoam: { value: new Color('#dfe9ea') },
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
