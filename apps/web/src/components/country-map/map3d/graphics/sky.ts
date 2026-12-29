import { Color, Vector3 } from 'three';
import { NOISE_UNIFORMS } from './noise.js';

/** North-west, about 42 degrees up: the same sun art/blender/terrain_bake.py lit the ground with. */
export const SUN_DIRECTION = new Vector3(-7.6, 9, -6.6).normalize();
export const SUN_NAME = 'sun';
export const CLOUD_HEIGHT = 2.4;

/** With reduced motion the clock stays here, where every puff of smoke is at a different height. */
const STILL_TIME = 4;

/** One clock and one sky for everything that moves with the air: clouds, fog, leaves, grass and water. */
export const SKY = {
  uTime: { value: STILL_TIME },
  /** How dark the shadow of a cloud is, from 0 to 1. */
  uClouds: { value: 0.34 },
  /** Colour of the air at the horizon, before film tones. */
  uHaze: { value: new Color() },
  ...NOISE_UNIFORMS,
};

const glslVector = ({ x, y, z }: Vector3) => `vec3(${[x, y, z].map((value) => value.toFixed(5)).join(', ')})`;

/** Sunlight that gets through the clouds at a place on the ground. Needs the shared noise before it. */
export const SKY_LIGHT = /* glsl */ `
#define SUN ${glslVector(SUN_DIRECTION)}
#define CLOUD_HEIGHT ${CLOUD_HEIGHT.toFixed(2)}
uniform float uTime;
uniform float uClouds;
uniform vec3 uHaze;

/** The open sky at a height above the horizon, from 0 to 1. */
vec3 skyAt(float height) {
  return mix(uHaze, uHaze * vec3(0.32, 0.5, 0.78), smoothstep(0.0, 0.45, height));
}

/** How much cloud there is over a place, from 0 to 1. */
float cloudCover(vec2 at) {
  return fbm(at * 0.3 + vec2(uTime * 0.012, uTime * 0.005));
}

float cloudLight(vec3 at) {
  vec2 above = at.xz + SUN.xz / SUN.y * (CLOUD_HEIGHT - at.y);
  return 1.0 - uClouds * smoothstep(0.5, 0.68, cloudCover(above));
}
`;
