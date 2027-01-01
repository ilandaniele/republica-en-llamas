import { NOISE } from './graphics/noise.js';
import { SKY_LIGHT } from './graphics/sky.js';

/** Varyings the ground detail needs from the vertex shader. */
export const GROUND_DETAIL_VERTEX = /* glsl */ `
varying vec3 vGround;
/** The real slope: the one the light uses is flattened. */
varying vec3 vSlope;
`;

/** What the baked ground is too coarse to show: grass, rock and tree crowns up close, snow, moss and the ground people wear. */
export const GROUND_DETAIL_FRAGMENT = /* glsl */ `
#define NEAR_GRAIN 1.9
#define FAR_GRAIN 0.43
/** The most that noise lowers the line of the snow. */
#define MAX_DRIFT 0.08
uniform sampler2D uGrain;
uniform float uGrainMix;
varying vec3 vGround;
varying vec3 vSlope;
${NOISE}
${SKY_LIGHT}

/** How much of the ground is open, rock and woods. */
vec3 groundKind(vec3 cover, float steep) {
  float rock = clamp(cover.r * 1.3 + smoothstep(0.34, 0.62, steep), 0.0, 1.0);
  float woods = clamp(cover.g * 1.4, 0.0, 1.0) * (1.0 - rock);
  return vec3(1.0 - rock - woods, rock, woods);
}

/** The grain seen from above and, on walls of rock, from the two sides, so it never stretches down a cliff. */
vec3 grainAt(vec3 at, float scale) {
  vec3 facing = pow(abs(vSlope), vec3(4.0));
  facing /= facing.x + facing.y + facing.z;
  vec3 above = texture2D(uGrain, at.xz * scale).rgb;
  if (facing.y > 0.97) return above;
  float side = texture2D(uGrain, at.xy * scale).g * facing.z + texture2D(uGrain, at.zy * scale).g * facing.x;
  return vec3(above.r, above.g * facing.y + side, above.b);
}

/** How much each kind of ground shows its grain. */
const vec3 GRAIN_STRENGTH = vec3(1.15, 2.1, 1.7);

/** The close-up grain seen from above alone, for the light to lean on. */
float grainAbove(vec2 at, vec3 kind) {
  return dot(texture2D(uGrain, at * NEAR_GRAIN).rgb - 0.5, kind * GRAIN_STRENGTH);
}

/** Light of the grain around 0: the kind of ground decides its texture, and two sizes of it hide the tiling. */
float groundGrain(vec3 at, vec3 kind, float distance) {
  float close = 1.0 - smoothstep(2.0, 10.0, distance);
  float middle = 1.0 - smoothstep(9.0, 26.0, distance);
  if (middle == 0.0) return 0.0;
  vec3 strength = kind * GRAIN_STRENGTH;
  float grain = dot(grainAt(at.zyx + 0.37, FAR_GRAIN) - 0.5, strength) * middle * 0.6;
  if (close > 0.0) grain += dot(grainAt(at, NEAR_GRAIN) - 0.5, strength) * close;
  return grain * uGrainMix;
}

/** The satellite sees the ground through a pale veil of air: this takes it off. */
vec3 richer(vec3 ground) {
  float light = dot(ground, vec3(0.3, 0.59, 0.11));
  return max(mix(vec3(light), ground, 1.04), 0.0) * (0.74 + 0.8 * smoothstep(0.0, 0.5, light));
}

/** Dry and lush stretches of open ground, where the picture taken from space is one flat colour. */
vec3 meadow(vec2 at, vec3 kind, float distance) {
  float seen = (1.0 - smoothstep(8.0, 22.0, distance)) * (1.0 - kind.y);
  if (seen <= 0.0) return vec3(1.0);
  float lush = fbm(at * 3.4) * 0.6 + noise(at * 14.0) * 0.4;
  return mix(vec3(1.0), mix(vec3(1.18, 1.06, 0.92), vec3(0.76, 0.92, 0.8), lush), seen * 0.8);
}

/** Layers of stone that follow the height, bent and broken, from reddish in the north to grey in the south. */
vec3 bedrock(vec3 at) {
  float bend = noise(at.xz * 2.6) * 0.07 + noise(at.xz * 11.0) * 0.012;
  float layer = noise(vec2((at.y + bend) * 46.0, at.x * 0.4 + at.z * 0.3));
  float south = smoothstep(-3.0, 2.5, at.z);
  vec3 pale = mix(vec3(0.44, 0.31, 0.21), vec3(0.33, 0.33, 0.33), south);
  vec3 dark = mix(vec3(0.21, 0.12, 0.08), vec3(0.12, 0.12, 0.13), south);
  return mix(dark, pale, smoothstep(0.2, 0.8, layer));
}

/** Snow settles above a line that comes down toward the south, thicker where the ground is flat. */
float snowAt(vec3 at, float steep) {
  float line = mix(0.56, 0.115, smoothstep(-7.0, 7.5, at.z));
  if (at.y < line - 0.015 - MAX_DRIFT) return 0.0;
  float drift = (fbm(at.xz * 7.0) - 0.5) * 0.13 + (noise(at.xz * 40.0) - 0.5) * 0.03;
  return smoothstep(line - 0.015, line + 0.05, at.y + drift) * (1.0 - smoothstep(0.42, 0.7, steep + drift));
}

/** Colour and strength of the ground around people: packed earth on roads and yards; lots, paving and gardens in town. */
vec4 wornGround(vec2 marks, float distance) {
  float broken = 1.0 - smoothstep(9.0, 20.0, distance);
  float ragged = (noise(vGround.xz * 34.0) * 0.6 + noise(vGround.xz * 90.0) * 0.4 - 0.5) * broken;
  float town = smoothstep(0.2, 0.7, marks.r + ragged * 0.55 * step(0.01, marks.r));
  float earth = smoothstep(0.15, 0.7, marks.g + ragged * 0.4 * step(0.01, marks.g));
  float garden = smoothstep(0.45, 0.62, noise(vGround.xz * 48.0)) * broken * 0.75;
  vec3 lots = mix(vec3(0.17, 0.19, 0.09), vec3(0.11, 0.17, 0.055), garden) * (1.0 + ragged * 0.4);
  vec3 soil = vec3(0.33, 0.25, 0.15) * (1.0 + ragged * 0.4);
  return vec4(mix(soil, lots, town), max(town * 0.5, earth * 0.45));
}
`;
