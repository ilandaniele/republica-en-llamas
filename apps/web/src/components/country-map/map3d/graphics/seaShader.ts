import { RELIEF_VERTEX } from '../relief.js';
import { NOISE } from './noise.js';
import { SKY_LIGHT } from './sky.js';

export const SEA_VERTEX = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
${RELIEF_VERTEX}
uniform mat4 uMirrorMatrix;
varying vec2 vWorld;
varying vec4 vMirror;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xz;
  vReliefUv = reliefUv(world);
  // The mirror lies on its own plane, where up is its z.
  vMirror = uMirrorMatrix * vec4(world.x, -world.z, world.y, 1.0);
  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

/** `estuary` is where the muddy water of the Río de la Plata lies, in world x and z. */
export const seaFragment = (estuary: readonly [number, number]) => /* glsl */ `
#include <common>
#include <fog_pars_fragment>
#define ESTUARY vec2(${estuary.map((value) => value.toFixed(3)).join(', ')})
#define FLOW_CYCLE 0.16
uniform sampler2D uRelief;
uniform sampler2D tMirror;
uniform float uMirror;
uniform float uFrost;
uniform vec3 uDeep;
uniform vec3 uShelf;
uniform vec3 uCoast;
uniform vec3 uSilt;
uniform vec3 uFoam;
varying vec2 vReliefUv;
varying vec2 vWorld;
varying vec4 vMirror;
${NOISE}
${SKY_LIGHT}

float coastAt(vec2 uv) {
  bool inside = all(greaterThanEqual(uv, vec2(0.0))) && all(lessThanEqual(uv, vec2(1.0)));
  return inside ? texture2D(uRelief, uv).b * 255.0 : 255.0;
}

/** One train of waves; those narrower than the distance between two pixels flatten out. */
vec2 train(vec2 p, float size, vec2 drift, float height, float across) {
  return noiseSlope(p * size + drift) * size * height / (1.0 + size * across);
}

/** How the water leans: long swell and trains of waves that cross it, with ripples only up close. */
vec2 leanAt(vec2 p, float ripples, float across) {
  float t = uTime * 0.35;
  vec2 lean = train(p, 2.3, vec2(t, t * 0.6), 0.55, across);
  lean += train(p, 6.1, -vec2(t * 1.1, t * 0.4), 0.3, across);
  lean += train(p, 15.0, vec2(-t, t * 1.7), 0.15, across);
  if (ripples > 0.0) {
    lean += train(p, 46.0, -vec2(t * 2.6, t), 0.05 * ripples, across);
    lean += train(p, 118.0, vec2(t, t * 4.0), 0.018 * ripples, across);
  }
  return lean * -0.03;
}

/** Light bent by the ripples into a moving net on a shallow bed. */
float causticNet(vec2 p) {
  float t = uTime * 0.5;
  float one = noise(p * 17.0 + vec2(t, -t * 0.7));
  float two = noise(TURN * p * 12.0 - vec2(t * 0.6, t));
  return pow(1.0 - min(abs(one - two) * 2.6, 1.0), 5.0);
}

void main() {
  float coast = coastAt(vReliefUv);
  float drift = noise(vWorld * 0.7) * 0.6 + noise(vWorld * 2.1) * 0.4;
  float depth = coast + (drift - 0.5) * 16.0 * smoothstep(1.0, 12.0, coast);
  vec3 water = mix(uCoast, uShelf, smoothstep(0.0, 9.0, depth));
  water = mix(water, uDeep, smoothstep(9.0, 70.0, depth));
  water *= 0.92 + drift * 0.18;
  vec2 river = (vWorld - ESTUARY) * mat2(0.86, 0.5, -0.5, 0.86) / vec2(1.55, 0.62);
  float silt = 0.72 * (1.0 - smoothstep(0.45, 1.25, length(river) + (drift - 0.5) * 0.5));
  water = mix(water, uSilt, silt);

  vec3 eye = cameraPosition - vec3(vWorld.x, 0.0, vWorld.y);
  float away = length(eye);
  float near = 1.0 - smoothstep(10.0, 34.0, away);
  float ripples = 1.0 - smoothstep(1.2, 6.0, away);
  float across = clamp(away * 0.003, 0.003, 0.03);
#ifdef FINE_WATER
  // The current runs along the coast. Two copies of the waves take turns, so neither is dragged too far.
  vec2 uphill = vec2(
    coastAt(vReliefUv + vec2(0.004, 0.0)) - coastAt(vReliefUv - vec2(0.004, 0.0)),
    coastAt(vReliefUv + vec2(0.0, 0.0025)) - coastAt(vReliefUv - vec2(0.0, 0.0025))
  );
  vec2 current = vec2(-uphill.y, uphill.x) / (length(uphill) + 6.0) * 0.16 + vec2(0.03, 0.045);
  vec2 phase = fract(uTime * FLOW_CYCLE + vec2(0.0, 0.5));
  float turn = abs(phase.x * 2.0 - 1.0);
  vec2 lean = mix(
    leanAt(vWorld - current * phase.x, ripples, across),
    leanAt(vWorld - current * phase.y + 3.7, ripples, across),
    turn
  );
#else
  vec2 lean = leanAt(vWorld, ripples, across);
#endif
  vec3 normal = normalize(vec3(lean.x * 2.2 * near, 1.0, lean.y * 2.2 * near));
  vec3 toEye = eye / away;
  float sunny = cloudLight(vec3(vWorld.x, 0.0, vWorld.y));

  float shallow = (1.0 - smoothstep(0.5, 7.0, coast)) * (1.0 - silt);
  water += vec3(0.5, 0.62, 0.5) * causticNet(vWorld + lean * 0.4) * shallow * ripples * 0.28 * sunny;
  water *= 0.7 + 0.42 * max(dot(normal, SUN), 0.0) * sunny;

  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(normal, toEye), 0.0), 4.2);
  vec3 bounced = reflect(-toEye, normal);
  vec3 sky = mix(vec3(0.5, 0.6, 0.68), vec3(0.17, 0.32, 0.56), smoothstep(0.0, 0.7, bounced.y));
  vec4 mirror = texture2D(tMirror, vMirror.xy / vMirror.w + normal.xz * 0.055);
  sky = mix(sky, mirror.rgb, mirror.a * uMirror);
  water = mix(water, sky, clamp(fresnel * 1.25, 0.0, 0.85));
  float glint = pow(max(dot(normal, normalize(SUN + toEye)), 0.0), 340.0);
  water += vec3(1.0, 0.9, 0.72) * glint * (0.3 + 1.5 * ripples) * near * sunny;

  float ragged = noise(vWorld * 26.0) * 0.8 + noise(vWorld * 60.0 + uTime * 0.2) * 0.4;
  float surf = 0.5 + 0.5 * sin(coast * 2.4 - uTime * 1.1 + ragged * 2.5);
  float lace = smoothstep(0.35, 0.75, noise(vWorld * 90.0 + lean * 6.0 - uTime * 0.12));
  float foam = (1.0 - smoothstep(0.2, 2.2, coast + ragged * 0.9)) * (0.25 + 0.5 * surf) * mix(1.0, lace, ripples * 0.7);
  water = mix(water, uFoam * (0.6 + 0.4 * sunny), foam);
  water = mix(water, vec3(0.86, 0.94, 1.0) * dot(water, vec3(0.3, 0.59, 0.11)), uFrost);
  gl_FragColor = vec4(water, 1.0);
  #include <fog_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
