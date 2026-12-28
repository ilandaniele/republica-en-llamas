import { DataTexture, LinearFilter, RedFormat, RepeatWrapping } from 'three';

const SIDE = 256;

/** Random points of a grid: the graphics card blends between them far faster than it can make them up. */
function paintNoise(): DataTexture {
  const points = Uint8Array.from({ length: SIDE * SIDE }, (_, index) => {
    const value = Math.sin((index % SIDE) * 127.1 + Math.floor(index / SIDE) * 311.7) * 43758.5453;
    return Math.floor((value - Math.floor(value)) * 256);
  });
  const texture = new DataTexture(points, SIDE, SIDE, RedFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** Every shader with `NOISE` in it needs this uniform. */
export const NOISE_UNIFORMS = { uNoise: { value: paintNoise() } };

/** Value noise every shader of the map shares. */
export const NOISE = /* glsl */ `
uniform sampler2D uNoise;

float noise(vec2 p) {
  vec2 f = fract(p);
  return textureLod(uNoise, (floor(p) + f * f * (3.0 - 2.0 * f) + 0.5) / ${SIDE}.0, 0.0).r;
}

/** Turned between octaves, so their grids never line up into visible creases. */
const mat2 TURN = mat2(1.6, 1.2, -1.2, 1.6);

float fbm(vec2 p) {
  vec2 q = TURN * p + 7.3;
  return noise(p) * 0.5 + noise(q) * 0.3 + noise(TURN * q + 2.9) * 0.2;
}

/** Which way the noise climbs, and how steeply. */
vec2 noiseSlope(vec2 p) {
  ivec2 cell = ivec2(floor(p));
  vec2 f = fract(p);
  vec2 blend = f * f * (3.0 - 2.0 * f);
  float a = texelFetch(uNoise, cell & ${SIDE - 1}, 0).r;
  float b = texelFetch(uNoise, (cell + ivec2(1, 0)) & ${SIDE - 1}, 0).r;
  float c = texelFetch(uNoise, (cell + ivec2(0, 1)) & ${SIDE - 1}, 0).r;
  float d = texelFetch(uNoise, (cell + 1) & ${SIDE - 1}, 0).r;
  return 6.0 * f * (1.0 - f) * (vec2(b - a, c - a) + (a - b - c + d) * blend.yx);
}
`;
