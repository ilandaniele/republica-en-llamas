import { DoubleSide, MeshStandardMaterial } from 'three';
import { underSky } from './surface.js';

const RIVER_COLOR = '#3d7585';

const ALONG_VERTEX = /* glsl */ `
#include <common>
attribute vec2 along;
varying vec2 vAlong;
`;

/** The current pulls the ripples down the river, faster in the middle than by the banks; they go where a pixel covers them whole. */
const CURRENT = /* glsl */ `
#include <color_fragment>
float bank = abs(vAlong.x);
vec2 stream = vec2(vAlong.x * 1.6, vAlong.y * 0.55 - uTime * (0.75 - bank * 0.35));
float resolved = 1.0 - smoothstep(0.03, 0.14, max(fwidth(stream.x), fwidth(stream.y)));
float ripple = mix(0.5, noise(stream * vec2(2.0, 1.4)) * 0.6 + noise(stream * vec2(4.5, 2.6) + 9.1) * 0.4, resolved);
float shallows = smoothstep(0.35, 0.95, bank + (ripple - 0.5) * 0.4);
diffuseColor.rgb = mix(diffuseColor.rgb * (0.55 + ripple * 0.35), vec3(0.2, 0.29, 0.22), shallows * 0.5);
float froth = smoothstep(0.66, 0.86, noise(stream * vec2(7.0, 2.2)) * 0.6 + ripple * 0.5) * smoothstep(0.3, 0.9, bank) * resolved;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.86, 0.86), froth * 0.22);
`;

const RIPPLED = /* glsl */ `
#include <normal_fragment_begin>
vec2 slope = vec2(dFdx(ripple), dFdy(ripple));
normal = normalize(normal + vec3(-slope * 1.6 * resolved, 0.0));
`;

/** The flatter the look, the more sky the water gives back. */
const SKY_ON_WATER = /* glsl */ `
#include <opaque_fragment>
float skim = 0.04 + 0.96 * pow(1.0 - clamp(dot(normal, geometryViewDir), 0.0, 1.0), 4.0);
gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.2, 0.31, 0.42), clamp(skim, 0.0, 0.55));
`;

/** Running water for the ribbons of the rivers. */
export function riverMaterial(): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    color: RIVER_COLOR,
    roughness: 0.32,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  material.onBeforeCompile = (shader) => {
    underSky(shader);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', ALONG_VERTEX)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlong = along;');
    shader.fragmentShader = shader.fragmentShader
      .replace('varying vec3 vPlace;', 'varying vec3 vPlace;\nvarying vec2 vAlong;')
      .replace('#include <color_fragment>', CURRENT)
      .replace('#include <normal_fragment_begin>', RIPPLED)
      .replace('#include <opaque_fragment>', SKY_ON_WATER);
  };
  material.customProgramCacheKey = () => 'river';
  return material;
}
