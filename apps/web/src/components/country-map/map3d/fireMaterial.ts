import { CustomBlending, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial } from 'three';
import { NOISE, NOISE_UNIFORMS } from './graphics/noise.js';
import { SKY } from './graphics/sky.js';

/** What each quad of a fire, or of the spray of a waterfall, is, as the shaders read it. */
export const QUAD_KIND = { smoke: 0, flame: 1, glow: 2, mist: 3 } as const;

const VERTEX = /* glsl */ `
#define SMOKE_CYCLE 0.085
#define WIND vec3(0.62, 0.0, -0.2)
attribute vec3 aBase;
/** Kind, random seed from 0 to 1, size, and how high the smoke climbs. */
attribute vec4 aQuad;
uniform float uTime;
varying vec2 vUv;
varying float vKind;
varying float vSeed;
varying float vAge;
void main() {
  float kind = aQuad.x;
  float seed = aQuad.y;
  float size = aQuad.z;
  float rise = aQuad.w;
  vUv = uv;
  vKind = kind;
  vSeed = seed;
  vAge = fract(seed + uTime * SMOKE_CYCLE);

  vec3 at = aBase;
  vec2 corner = position.xy;
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 cameraUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 cameraRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  if (kind < 0.5 || kind > 2.5) {
    float sway = sin(seed * 40.0 + uTime * 0.5 + vAge * 5.0) * 0.05 * vAge;
    at += (up * (0.1 + vAge * 0.9) + WIND * pow(vAge, 1.5) + vec3(sway, 0.0, sway)) * rise;
    size *= 0.4 + vAge * 1.5;
    float turn = seed * 6.2831 + (seed - 0.5) * uTime * 0.25;
    corner = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * corner;
    up = cameraUp;
  } else if (kind < 1.5) {
    up = normalize(mix(up, cameraUp, 0.45));
    corner = vec2(corner.x * 0.72, corner.y + 0.42);
  } else {
    up = cameraUp;
    size *= 0.92 + 0.08 * sin(uTime * 9.0 + seed * 30.0);
  }
  float scale = length(modelMatrix[0].xyz);
  vec3 world = (modelMatrix * vec4(at, 1.0)).xyz;
  world += (cameraRight * corner.x + up * corner.y) * size * scale;
  // Nearer than the ground it stands on, so slopes do not slice it.
  world += normalize(cameraPosition - world) * size * scale;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
/** Flames are brighter than anything the sun lights, so they glow through the bloom of the camera. */
#define FLAME_LIGHT 3.2
uniform float uTime;
varying vec2 vUv;
varying float vKind;
varying float vSeed;
varying float vAge;

${NOISE}

/** Colour, how much of it there is, and how much it hides what is behind (0 adds light instead). */
vec3 smoke(vec2 p, out float amount, out float cover) {
  float billow = fbm(p * 1.7 + vSeed * 31.0 + vec2(0.0, uTime * 0.12));
  float reach = length(p);
  float density = 1.0 - smoothstep(0.25, 0.95, reach + (billow - 0.5) * 0.95);
  density *= 1.0 - smoothstep(0.7, 1.0, reach);
  amount = density * smoothstep(0.0, 0.09, vAge) * pow(1.0 - vAge, 1.25) * 0.62;
  cover = 1.0;
  float light = clamp(0.42 + (billow - 0.5) * 1.3 + vAge * 0.35, 0.0, 1.0);
  vec3 color = mix(vec3(0.012, 0.011, 0.011), vec3(0.2, 0.185, 0.17), light * (0.35 + 0.65 * vAge));
  return mix(color, vec3(0.9, 0.22, 0.03), (1.0 - smoothstep(0.02, 0.2, vAge)) * 0.45);
}
vec3 flame(vec2 uv, out float amount, out float cover) {
  float time = uTime * 1.9 + vSeed * 19.0;
  float lick = (fbm(vec2(uv.y * 1.8 + vSeed * 9.0, uv.y * 1.4 - time)) - 0.5) * uv.y * 1.5;
  float x = (uv.x - 0.5) * 2.0 + lick;
  float width = sqrt(max(uv.y, 0.0) * 5.0 + 0.12) * pow(max(1.0 - uv.y, 0.0), 0.85) * 0.75;
  float body = 1.0 - abs(x) / max(width, 0.02);
  float heat = body + (fbm(vec2(x * 2.2, uv.y * 3.0 - time * 1.4)) - 0.55) * 0.9;
  amount = smoothstep(0.0, 0.35, heat) * smoothstep(0.0, 0.08, uv.y);
  cover = 0.35;
  vec3 color = mix(vec3(0.75, 0.06, 0.0), vec3(1.0, 0.3, 0.02), smoothstep(0.05, 0.4, heat));
  color = mix(color, vec3(1.0, 0.8, 0.32), smoothstep(0.4, 0.95, heat - uv.y * 0.25));
  return color * FLAME_LIGHT;
}
/** Spray that hangs over falling water and thins out as it climbs. */
vec3 mist(vec2 p, out float amount, out float cover) {
  float billow = fbm(p * 1.4 + vSeed * 31.0 + vec2(0.0, -uTime * 0.2));
  float density = 1.0 - smoothstep(0.05, 0.95, length(p) + (billow - 0.5) * 0.9);
  amount = density * smoothstep(0.0, 0.15, vAge) * pow(1.0 - vAge, 1.4) * 0.3;
  cover = 1.0;
  return vec3(0.78, 0.86, 0.9);
}
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float amount;
  float cover;
  vec3 color;
  if (vKind < 0.5) color = smoke(p, amount, cover);
  else if (vKind < 1.5) color = flame(vUv, amount, cover);
  else if (vKind > 2.5) color = mist(p, amount, cover);
  else {
    color = vec3(1.0, 0.26, 0.04) * FLAME_LIGHT * 0.6;
    amount = pow(max(1.0 - length(p), 0.0), 2.0) * 0.5;
    cover = 0.0;
  }
  if (amount < 0.004) discard;
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * amount, amount * cover);
}
`;

/** Shared by every fire on the map: one program, one clock. */
export const FIRE_MATERIAL = new ShaderMaterial({
  vertexShader: VERTEX,
  fragmentShader: FRAGMENT,
  uniforms: { uTime: SKY.uTime, ...NOISE_UNIFORMS },
  transparent: true,
  depthWrite: false,
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
});
