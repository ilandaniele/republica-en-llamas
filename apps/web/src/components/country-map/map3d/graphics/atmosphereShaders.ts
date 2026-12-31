import { NOISE } from './noise.js';
import { SKY_LIGHT } from './sky.js';

export const SCREEN_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

/**
 * Half-size pass over the depth of the scene. Red: light that reaches each fold. Green: how much of the ground
 * shows through the fog. Blue: sunlight caught by the fog on the way. Alpha: distance, to scale it up again.
 */
export const AIR_FRAGMENT = /* glsl */ `
#define FOLD_SAMPLES 11
#define FOLD_TURNS 3.0
/** Beyond this the depth is too coarse to tell folds from grain. */
#define FOLD_REACH 90.0
#define AIR_STEPS 8
#define FOG_TOP 0.55
/** Farther than this the haze already covers the mist. */
#define FOG_REACH 40.0
uniform sampler2D tDepth;
uniform sampler2DShadow tSunShadow;
uniform mat4 uSunMatrix;
uniform float uSunShadow;
uniform mat4 uProjection;
uniform mat4 uFromClip;
uniform mat4 uToWorld;
uniform vec2 uTexel;
uniform float uFog;
varying vec2 vUv;
${NOISE}
${SKY_LIGHT}

/** Only the terms a camera's matrix has: this runs many times for each pixel. */
vec3 viewAt(vec2 uv) {
  vec3 at = vec3(uv, textureLod(tDepth, uv, 0.0).r) * 2.0 - 1.0;
  vec2 across = at.xy * vec2(uFromClip[0][0], uFromClip[1][1]) + uFromClip[3].xy;
  return vec3(across, -1.0) / (uFromClip[2][3] * at.z + uFromClip[3][3]);
}

/** The side of an edge that belongs to the same surface. */
vec3 slope(vec3 here, vec2 across) {
  vec3 ahead = viewAt(vUv + across) - here;
  vec3 behind = here - viewAt(vUv - across);
  return abs(ahead.z) < abs(behind.z) ? ahead : behind;
}

float foldLight(vec3 here, float jitter) {
  vec3 normal = normalize(cross(slope(here, vec2(uTexel.x, 0.0)), slope(here, vec2(0.0, uTexel.y))));
  float reach = clamp(-here.z * 0.045, 0.012, 0.3);
  float onScreen = reach * uProjection[1][1] / -here.z * 0.5;
  float shade = 0.0;
  for (int i = 0; i < FOLD_SAMPLES; i++) {
    float share = (float(i) + jitter) / float(FOLD_SAMPLES);
    float angle = (share * FOLD_TURNS + jitter) * 6.2831853;
    vec2 at = vUv + vec2(cos(angle) * uTexel.x / uTexel.y, sin(angle)) * share * onScreen;
    vec3 gap = viewAt(at) - here;
    float squared = dot(gap, gap);
    float near = max(reach * reach - squared, 0.0) / (reach * reach);
    shade += near * near * max(dot(gap, normal) / (sqrt(squared) + 1e-5) - 0.12, 0.0);
  }
  return clamp(1.0 - shade * 3.4 / float(FOLD_SAMPLES), 0.0, 1.0);
}

/** Mist that lies on low ground in drifting banks. */
float fogAt(vec3 at) {
  float bank = fbm(at.xz * 0.55 - vec2(uTime * 0.02, uTime * 0.008) + at.y * 0.6);
  return uFog * exp(-max(at.y, 0.0) * 9.0) * (0.03 + smoothstep(0.52, 0.8, bank));
}

float sunAt(vec3 at) {
  if (uSunShadow <= 0.0) return 1.0;
  vec3 place = (uSunMatrix * vec4(at, 1.0)).xyz;
  if (any(lessThan(place, vec3(0.0))) || any(greaterThan(place, vec3(1.0)))) return 1.0;
  return mix(1.0, texture(tSunShadow, place), uSunShadow);
}

void main() {
  vec3 here = viewAt(vUv);
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float folds = -here.z < FOLD_REACH ? foldLight(here, jitter) : 1.0;

  vec3 ground = (uToWorld * vec4(here, 1.0)).xyz;
  vec3 ray = ground - cameraPosition;
  ray *= min(1.0, FOG_REACH / length(ray));
  float start = cameraPosition.y > FOG_TOP ? (cameraPosition.y - FOG_TOP) / max(-ray.y, 1e-4) : 0.0;
  float through = 1.0;
  float caught = 0.0;
  if (start < 1.0 && uFog > 0.0) {
    float stretch = length(ray) * (1.0 - start) / float(AIR_STEPS);
    float toSun = dot(normalize(ray), SUN);
    float glow = 0.35 + 0.65 * pow(max(toSun * 0.5 + 0.5, 0.0), 3.0);
    for (int i = 0; i < AIR_STEPS; i++) {
      vec3 at = cameraPosition + ray * mix(start, 1.0, (float(i) + jitter) / float(AIR_STEPS));
      float blocked = 1.0 - exp(-fogAt(at) * stretch);
      caught += through * blocked * sunAt(at) * glow;
      through *= 1.0 - blocked;
    }
    caught *= cloudLight(ground);
  }
  gl_FragColor = vec4(folds, through, caught, -here.z);
}
`;

/** The film stage writes to the screen by itself, so nothing is added to its shader. */
export const FILM_VERTEX = /* glsl */ `
precision highp float;
attribute vec3 position;
attribute vec2 uv;
${SCREEN_VERTEX}`;

/** Lays the folds and the fog over the scene, keeping them inside the edges they belong to, then develops it. */
export const FILM_FRAGMENT = /* glsl */ `
precision highp float;
#define GLOW 0.19
#include <tonemapping_pars_fragment>
#include <colorspace_pars_fragment>
uniform sampler2D tGlow;
uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform sampler2D tAir;
uniform mat4 uFromClip;
uniform vec2 uTexel;
uniform vec3 uFogColor;
uniform vec3 uSunColor;
varying vec2 vUv;

void main() {
  vec4 clip = uFromClip * vec4(vec3(vUv, texture2D(tDepth, vUv).r) * 2.0 - 1.0, 1.0);
  float here = -clip.z / clip.w;
  vec3 air = vec3(0.0);
  float total = 1e-5;
  // Each reading lies where four points meet, so four of them take in all sixteen and their grain evens out.
  vec2 corner = floor(vUv / uTexel + 0.5) * uTexel;
  for (int x = -1; x <= 1; x += 2) {
    for (int y = -1; y <= 1; y += 2) {
      vec4 near = texture2D(tAir, corner + vec2(x, y) * uTexel);
      float weight = 1.0 / (0.02 + abs(near.a - here) / here * 30.0);
      air += near.rgb * weight;
      total += weight;
    }
  }
  air /= total;
  vec3 color = texture2D(tDiffuse, vUv).rgb;
  color *= mix(vec3(0.2, 0.17, 0.2), vec3(1.0), air.r);
  color = color * air.g + uFogColor * (1.0 - air.g) + uSunColor * air.b;
  // Film tones wash colours out; this puts back what they take.
  color = max(mix(vec3(dot(color, vec3(0.3, 0.59, 0.11))), color, 1.16), 0.0) + texture2D(tGlow, vUv).rgb * GLOW;
  gl_FragColor = sRGBTransferOETF(vec4(ACESFilmicToneMapping(color), 1.0));
}
`;
