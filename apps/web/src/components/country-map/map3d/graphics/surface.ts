import type { Material, WebGLProgramParametersWithUniforms } from 'three';
import { NOISE } from './noise.js';
import { SKY, SKY_LIGHT } from './sky.js';

const PLACE_VERTEX = /* glsl */ `
#include <project_vertex>
vec4 placed = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
placed = instanceMatrix * placed;
#endif
vPlace = (modelMatrix * placed).xyz;
`;

const PLACE_FRAGMENT = /* glsl */ `
#include <common>
varying vec3 vPlace;
${NOISE}
${SKY_LIGHT}
`;

/** The shadow of the clouds takes the light of the sun, not that of the sky. */
const CLOUDED = /* glsl */ `
#include <lights_fragment_end>
float clouded = cloudLight(vPlace);
reflectedLight.directDiffuse *= clouded;
reflectedLight.directSpecular *= clouded;
`;

/** Gives a shader the place of each point on the map and the shadow of the clouds. */
export function underSky(shader: WebGLProgramParametersWithUniforms) {
  Object.assign(shader.uniforms, SKY);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vPlace;')
    .replace('#include <project_vertex>', PLACE_VERTEX);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', PLACE_FRAGMENT)
    .replace('#include <lights_fragment_end>', CLOUDED);
}

/** Cool, dark blues are glass and water on every model: they shine, while plaster and brick stay matt and stained. */
const WEATHERED = /* glsl */ `
#include <color_fragment>
float glass = smoothstep(0.03, 0.1, diffuseColor.b - diffuseColor.r) * (1.0 - smoothstep(0.3, 0.5, diffuseColor.r));
float stain = noise(vPlace.xz * 900.0 + vPlace.y * 500.0) * 0.5 + noise(vPlace.xy * 260.0 + vPlace.z * 170.0) * 0.5;
diffuseColor.rgb *= mix(0.84 + stain * 0.3, 0.75, glass);
`;

/** Stains, matt walls and shining windows for anything built. */
export function weathered<T extends Material>(material: T): T {
  material.onBeforeCompile = (shader) => {
    underSky(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <color_fragment>', WEATHERED)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.12, glass);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = glass * 0.55;');
  };
  material.customProgramCacheKey = () => 'weathered';
  return material;
}
