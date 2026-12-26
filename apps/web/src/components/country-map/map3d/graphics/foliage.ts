import { DoubleSide, MeshStandardMaterial, SRGBColorSpace, TextureLoader } from 'three';
import type { Texture, WebGLProgramParametersWithUniforms } from 'three';
import { underSky } from './surface.js';

/** Cut-out leaves, ferns, vines and grass painted by art/blender/foliage_atlas.py. */
const SHEET_URL = '/textures/foliage.webp';
const CUT = 0.42;

let sheet: Texture | null = null;

function foliageSheet(): Texture {
  sheet ??= new TextureLoader().load(SHEET_URL, (texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.flipY = false;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  });
  return sheet;
}

/** Taller parts lean more, in gusts that cross the map. */
const SWAY = /* glsl */ `
#include <begin_vertex>
vec4 rooted = modelMatrix *
#ifdef USE_INSTANCING
  instanceMatrix *
#endif
  vec4(0.0, 0.0, 0.0, 1.0);
float gust = 0.5 + 0.5 * sin(uTime * 0.7 + rooted.x * 1.9 + rooted.z * 1.3);
vec2 breeze = vec2(sin(uTime * 2.3 + rooted.x * 17.0 + position.x * 40.0), cos(uTime * 1.9 + rooted.z * 19.0 + position.z * 40.0));
float kind = fract(sin(dot(rooted.xz, vec2(127.1, 311.7))) * 43758.5453);
#ifdef USE_COLOR
// Few of the trees that can bloom do; the rest stay green, each of its own tone.
float blooms = step(vColor.g * 1.15, vColor.b) * step(kind, 0.8);
vColor.rgb = mix(vColor.rgb, vec3(0.42, 0.95, 0.2) * vColor.g, blooms);
vColor.rgb *= mix(vec3(0.82, 0.94, 0.9), vec3(1.2, 1.1, 0.88), fract(kind * 7.0));
#endif
transformed.xz += (vec2(0.5, 0.2) * gust + breeze * 0.35) * position.y * 0.07;
`;

/** The sheet is painted in middle grey; this brings its average back to the colour of the plant. */
const LEAF_COLOR = /* glsl */ `
#include <color_fragment>
diffuseColor.rgb *= 2.1;
`;

/** The leaves carry the light of their whole crown, on both of their sides. */
const CROWN_NORMAL = /* glsl */ `
#include <normal_fragment_begin>
normal = normalize(vNormal);
`;

/** Leaves let the sun through: against the light they glow a warm green instead of going dark. */
const TRANSLUCENT = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  vec3 toSun = normalize((viewMatrix * vec4(SUN, 0.0)).xyz);
  float behind = pow(clamp(dot(geometryViewDir, -toSun) * 0.5 + 0.5, 0.0, 1.0), 2.0);
  float turned = clamp(0.55 - dot(normal, toSun) * 0.6, 0.0, 1.0);
  reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * vec3(1.05, 1.1, 0.5) * behind * turned * 0.5;
}
#endif
#include <lights_fragment_end>
`;

function dress(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <lights_fragment_end>', TRANSLUCENT)
    .replace('#include <color_fragment>', LEAF_COLOR)
    .replace('#include <normal_fragment_begin>', CROWN_NORMAL);
  underSky(shader);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float uTime;')
    .replace('#include <begin_vertex>', SWAY);
}

/** Leaves and grass. `also` adds to the shader what a kind of plant needs of its own, under its own `name`. */
export function foliageMaterial(
  name = 'foliage',
  also: (shader: WebGLProgramParametersWithUniforms) => void = () => undefined,
): MeshStandardMaterial {
  const material = new MeshStandardMaterial({
    map: foliageSheet(),
    vertexColors: true,
    alphaTest: CUT,
    side: DoubleSide,
    roughness: 0.82,
  });
  material.onBeforeCompile = (shader) => {
    dress(shader);
    also(shader);
  };
  material.customProgramCacheKey = () => name;
  return material;
}
