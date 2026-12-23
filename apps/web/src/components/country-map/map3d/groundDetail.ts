/** Varyings the ground detail needs from the vertex shader. */
export const GROUND_DETAIL_VERTEX = /* glsl */ `
varying vec2 vGround;
`;

/** What the baked ground is too coarse to show: grass, rock and tree crowns up close, and the ground people wear. */
export const GROUND_DETAIL_FRAGMENT = /* glsl */ `
#define NEAR_GRAIN 1.9
#define FAR_GRAIN 0.43
uniform sampler2D uGrain;
uniform float uGrainMix;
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

/** Light of the grain around 1: the kind of ground decides its texture, and two sizes of it hide the tiling. */
float groundGrain(vec3 cover, float distance) {
  vec3 near = texture2D(uGrain, vGround * NEAR_GRAIN).rgb;
  vec3 far = texture2D(uGrain, vGround.yx * FAR_GRAIN + 0.37).rgb;
  float close = 1.0 - smoothstep(1.5, 7.0, distance);
  float middle = 1.0 - smoothstep(7.0, 22.0, distance);
  float rock = clamp(cover.r * 1.3, 0.0, 1.0);
  float woods = clamp(cover.g * 1.4, 0.0, 1.0) * (1.0 - rock);
  vec3 kind = vec3(1.0 - rock - woods, rock, woods);
  vec3 strength = kind * vec3(0.75, 1.5, 1.3);
  return 1.0 + (dot(near - 0.5, strength) * close + dot(far - 0.5, strength) * middle * 0.6) * uGrainMix;
}

/** Colour and strength of the ground around people: packed earth on roads and yards; lots, paving and gardens in town. */
vec4 wornGround(vec2 marks, float distance) {
  float broken = 1.0 - smoothstep(9.0, 20.0, distance);
  float ragged = (groundNoise(vGround * 34.0) * 0.6 + groundNoise(vGround * 90.0) * 0.4 - 0.5) * broken;
  float town = smoothstep(0.2, 0.7, marks.r + ragged * 0.55 * step(0.01, marks.r));
  float earth = smoothstep(0.15, 0.7, marks.g + ragged * 0.4 * step(0.01, marks.g));
  float garden = smoothstep(0.45, 0.62, groundNoise(vGround * 48.0)) * broken * 0.75;
  vec3 lots = mix(vec3(0.2, 0.18, 0.12), vec3(0.11, 0.16, 0.06), garden) * (1.0 + ragged * 0.4);
  vec3 soil = vec3(0.33, 0.25, 0.15) * (1.0 + ragged * 0.4);
  return vec4(mix(soil, lots, town), max(town * 0.6, earth * 0.45));
}
`;
