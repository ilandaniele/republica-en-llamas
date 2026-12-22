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

/** Colour of the farm plot at a place, multiplied into the ground. */
vec3 plot(vec2 at, float near) {
  vec2 p = SKEW * at / PLOT;
  p.x += floor(p.y) * 0.37;
  vec2 cell = floor(p);
  vec2 f = fract(p);
  float crop = groundHash(cell);
  vec3 tint = crop < 0.3 ? vec3(1.16, 1.08, 0.72) : crop < 0.55 ? vec3(0.8, 1.0, 0.76) : crop < 0.7 ? vec3(1.1, 0.96, 0.84) : vec3(0.96, 1.08, 0.88);
  float along = groundHash(cell + 7.0) < 0.5 ? f.x : f.y;
  tint *= 1.0 + 0.09 * near * sin(along * 250.0);
  vec2 edge = min(f, 1.0 - f) * PLOT;
  return tint * mix(0.72, 1.0, smoothstep(0.0015, 0.005, min(edge.x, edge.y)));
}

vec3 groundDetail(float elevation, float distance) {
  float shown = 1.0 - smoothstep(4.0, 11.0, distance);
  if (shown <= 0.0) return vec3(1.0);
  float near = 1.0 - smoothstep(0.8, 2.4, distance);
  float fromPlains = length((vGround - PLAINS_CENTRE) / PLAINS_REACH) + 0.3 * groundNoise(vGround * 1.3);
  float farmed = (1.0 - smoothstep(1.05, 1.2, fromPlains)) * (1.0 - smoothstep(0.04, 0.12, elevation)) * step(0.3, groundNoise(vGround * 1.7));
  vec3 wild = vec3(scrub(vGround, near));
  return mix(vec3(1.0), mix(wild, plot(vGround, near) * mix(1.0, wild.x, 0.5), farmed), shown);
}
`;
