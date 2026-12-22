import { project } from '../map/geography.js';
import type { Point } from '../map/rings.js';
import { toWorld } from './world.js';

/** The farmed plains of the Río de la Plata (lon, lat): an ellipse from its centre and its east and south ends. */
const PLAINS: Record<'centre' | 'east' | 'south', Point> = {
  centre: [-60.9, -34.3],
  east: [-55, -34.3],
  south: [-60.9, -38.9],
};

const glsl = (value: number) => value.toFixed(4);
const [x, z] = toWorld(...project(...PLAINS.centre));
const reach = {
  x: toWorld(...project(...PLAINS.east))[0] - x,
  z: toWorld(...project(...PLAINS.south))[1] - z,
};

/** Varyings the ground detail needs from the vertex shader. */
export const GROUND_DETAIL_VERTEX = /* glsl */ `
varying vec2 vGround;
`;

/**
 * What the baked ground is too coarse to show: farm plots with their crop rows on the pampas and scrub
 * everywhere else. It costs no download and fades out before it could shimmer.
 */
export const GROUND_DETAIL_FRAGMENT = /* glsl */ `
#define PLOT vec2(0.21, 0.15)
#define PLAINS_CENTRE vec2(${glsl(x)}, ${glsl(z)})
#define PLAINS_REACH vec2(${glsl(reach.x)}, ${glsl(reach.z)})
#define SKEW mat2(0.978, 0.208, -0.208, 0.978)
varying vec2 vGround;

float groundHash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float groundNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(groundHash(cell), groundHash(cell + vec2(1.0, 0.0)), f.x),
    mix(groundHash(cell + vec2(0.0, 1.0)), groundHash(cell + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

/** Light of the scrub around 1. */
float scrub(vec2 at, float near) {
  float coarse = groundNoise(at * 9.0) + 0.5 * groundNoise(at * 23.0);
  float fine = groundNoise(at * 70.0) * near;
  return 0.8 + coarse * 0.22 + fine * 0.12;
}

/** Colour of the farm plot at a place, multiplied into the ground; alpha is 0 where nobody sows. */
vec4 plot(vec2 at, float near) {
  vec2 p = SKEW * at / PLOT;
  float shift = floor(p.y) * 0.37;
  p.x += shift;
  vec2 cell = floor(p);
  vec2 centre = (cell + 0.5 - vec2(shift, 0.0)) * PLOT * SKEW;
  float fromPlains = length((centre - PLAINS_CENTRE) / PLAINS_REACH) + 0.3 * groundNoise(centre * 1.3) + 0.25 * groundHash(cell + 3.0);
  float sown = step(fromPlains, 1.2) * step(0.26, groundNoise(centre * 1.7) + 0.2 * groundHash(cell + 5.0));
  vec2 f = fract(p);
  float crop = groundHash(cell);
  vec3 tint = crop < 0.3 ? vec3(1.16, 1.08, 0.72) : crop < 0.55 ? vec3(0.8, 1.0, 0.76) : crop < 0.7 ? vec3(1.1, 0.96, 0.84) : vec3(0.96, 1.08, 0.88);
  float along = groundHash(cell + 7.0) < 0.5 ? f.x : f.y;
  tint *= 1.0 + 0.09 * near * sin(along * 250.0);
  vec2 edge = min(f, 1.0 - f) * PLOT;
  return vec4(tint * mix(0.72, 1.0, smoothstep(0.0015, 0.005, min(edge.x, edge.y))), sown);
}

vec3 groundDetail(float elevation, float distance) {
  float shown = 1.0 - smoothstep(4.0, 11.0, distance);
  if (shown <= 0.0) return vec3(1.0);
  float near = 1.0 - smoothstep(0.8, 2.4, distance);
  vec4 field = plot(vGround, near);
  float farmed = field.a * (1.0 - smoothstep(0.04, 0.12, elevation));
  vec3 wild = vec3(scrub(vGround, near));
  return mix(vec3(1.0), mix(wild, field.rgb * mix(1.0, wild.x, 0.5), farmed), shown);
}

/** Colour and strength of the ground around people: packed earth on roads and yards; lots, paving and gardens in town. */
vec4 wornGround(vec2 marks, float distance) {
  float broken = 1.0 - smoothstep(9.0, 20.0, distance);
  float ragged = (groundNoise(vGround * 34.0) * 0.6 + groundNoise(vGround * 90.0) * 0.4 - 0.5) * broken;
  float town = smoothstep(0.2, 0.7, marks.r + ragged * 0.55 * step(0.01, marks.r));
  float earth = smoothstep(0.15, 0.7, marks.g + ragged * 0.4 * step(0.01, marks.g));
  float garden = smoothstep(0.45, 0.62, groundNoise(vGround * 48.0)) * broken * 0.75;
  vec3 lots = mix(vec3(0.47, 0.41, 0.33), vec3(0.16, 0.27, 0.08), garden) * (1.0 + ragged * 0.4);
  vec3 soil = vec3(0.36, 0.24, 0.13) * (1.0 + ragged * 0.4);
  return vec4(mix(soil, lots, town), max(town * 0.85, earth * 0.6));
}
`;
