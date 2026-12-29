import { project } from '../../map/geography.js';
import { toWorld } from '../world.js';
import { NOISE } from './noise.js';
import { SKY_LIGHT } from './sky.js';

/** Always behind everything: only what nothing else covers is painted. */
export const BACKDROP_VERTEX = /* glsl */ `
varying vec3 vWay;
void main() {
  vWay = position;
  vec4 at = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = at.xyww;
}
`;

/** The colour of the fog at the horizon, as three lays it (after film tones), so the far sea melts into it. */
export const BACKDROP_FRAGMENT = /* glsl */ `
uniform vec3 fogColor;
varying vec3 vWay;
#include <common>
${NOISE}
${SKY_LIGHT}
void main() {
  vec3 way = normalize(vWay);
  vec3 sky = skyAt(way.y);
  float toSun = max(dot(way, SUN), 0.0);
  sky += vec3(1.0, 0.82, 0.55) * (pow(toSun, 6.0) * 0.14 + pow(toSun, 90.0) * 0.5);
  gl_FragColor = vec4(sky, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = mix(fogColor, gl_FragColor.rgb, smoothstep(0.0, 0.1, way.y));
}
`;

const [WEST, NORTH] = toWorld(...project(-74.5, -21));
const [EAST, SOUTH] = toWorld(...project(-53, -56));
const pair = (x: number, z: number) => `vec2(${x.toFixed(2)}, ${z.toFixed(2)})`;

export const CLOUD_VERTEX = /* glsl */ `
varying vec3 vPlace;
void main() {
  vPlace = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vPlace, 1.0);
}
`;

/** The clouds that cast the shadows of the map. They never cover the country, nor what the player looks at. */
export const CLOUD_FRAGMENT = /* glsl */ `
#define REACH 55.0
#define COUNTRY ${pair((WEST + EAST) / 2, (NORTH + SOUTH) / 2)}
#define COUNTRY_REACH ${pair((EAST - WEST) / 2, (SOUTH - NORTH) / 2)}
uniform vec3 uFocus;
uniform float uOpening;
uniform float uPresence;
varying vec3 vPlace;
#include <common>
${NOISE}
${SKY_LIGHT}
void main() {
  float open = smoothstep(uOpening * 0.2, uOpening * 0.45, distance(vPlace.xz, uFocus.xz));
  open *= smoothstep(0.9, 1.35, length((vPlace.xz - COUNTRY) / COUNTRY_REACH));
  float away = distance(vPlace, cameraPosition);
  float shown = open * uPresence * (1.0 - smoothstep(REACH * 0.45, REACH, away));
  float cover = cloudCover(vPlace.xz);
  if (shown <= 0.0 || cover < 0.46) discard;
  float wisps = fbm(vPlace.xz * 1.7 - vec2(uTime * 0.02, 0.0));
  float thick = smoothstep(0.54, 0.78, cover + (wisps - 0.5) * 0.36);
  float towardsSun = fbm((vPlace.xz + SUN.xz * 0.16) * 1.7 - vec2(uTime * 0.02, 0.0));
  float shaded = smoothstep(-0.12, 0.16, towardsSun - wisps + (cover - 0.6) * 0.5);
  vec3 cloud = mix(vec3(1.0, 0.96, 0.9), uHaze * 1.1, shaded * 0.8);
  cloud = mix(cloud, uHaze, smoothstep(REACH * 0.2, REACH * 0.8, away));
  gl_FragColor = vec4(cloud, thick * shown * 0.72);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
