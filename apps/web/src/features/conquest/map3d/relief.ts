import { DataTexture, LinearFilter, RGBAFormat, SRGBColorSpace, Vector4 } from 'three';
import type { Material, WebGLProgramParametersWithUniforms } from 'three';
import { TERRAIN_BOUNDS, getTerrain } from '../map/terrain.js';
import { terrainBiome } from '../map/terrainImages.js';
import { WORLD_SCALE, toWorld } from './world.js';

const MAX_ELEVATION = 7000;

export interface ReliefUniforms {
  uRelief: { value: DataTexture };
  /** Natural vegetation colour of each cell, the same tint as the 2D map. */
  uBiome: { value: DataTexture };
  /** World x and z of the raster origin, then 1 / world width and 1 / world depth. */
  uReliefRect: { value: Vector4 };
}

function rasterTexture(data: Uint8Array, cols: number, rows: number): DataTexture {
  const texture = new DataTexture(data, cols, rows, RGBAFormat);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * The terrain raster as a texture: R hillshade, G elevation, B distance to the coast (map units),
 * A land mask. Province, neighbour and sea shaders all read it.
 */
export function createRelief(): ReliefUniforms {
  const terrain = getTerrain();
  const { cols, rows, land, shade, elevation, coast } = terrain;
  const data = new Uint8Array(cols * rows * 4);
  const biome = new Uint8Array(cols * rows * 4);
  for (let i = 0; i < land.length; i++) {
    data[i * 4] = (shade[i]! + 1) * 127.5;
    data[i * 4 + 1] = (Math.min(elevation[i]!, MAX_ELEVATION) / MAX_ELEVATION) * 255;
    data[i * 4 + 2] = Math.min(coast[i]!, 255);
    data[i * 4 + 3] = land[i] ? 255 : 0;
    if (land[i]) biome.set([...terrainBiome(terrain, i), 255], i * 4);
  }
  const texture = rasterTexture(data, cols, rows);
  const biomeTexture = rasterTexture(biome, cols, rows);
  biomeTexture.colorSpace = SRGBColorSpace;
  const [x, z] = toWorld(TERRAIN_BOUNDS.x, TERRAIN_BOUNDS.y);
  const rect = new Vector4(
    x,
    z,
    1 / (TERRAIN_BOUNDS.width * WORLD_SCALE),
    1 / (TERRAIN_BOUNDS.height * WORLD_SCALE),
  );
  return { uRelief: { value: texture }, uBiome: { value: biomeTexture }, uReliefRect: { value: rect } };
}

export const RELIEF_VERTEX = /* glsl */ `
uniform vec4 uReliefRect;
varying vec2 vReliefUv;
vec2 reliefUv(vec4 world) {
  return (world.xz - uReliefRect.xy) * uReliefRect.zw;
}
`;

/**
 * Lays the biome tint, hillshade and snow over a standard material, so party colours keep their hue
 * but sit on real-looking ground. One shader program is shared by every province.
 */
export function withRelief<T extends Material>(
  material: T,
  relief: ReliefUniforms,
  snow = 0.55,
  biome = 0.4,
): T {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, relief, { uReliefSnow: { value: snow }, uBiomeMix: { value: biome } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${RELIEF_VERTEX}`)
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvReliefUv = reliefUv(modelMatrix * vec4(transformed, 1.0));',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform sampler2D uRelief;\nuniform sampler2D uBiome;\nuniform float uReliefSnow;\nuniform float uBiomeMix;\nvarying vec2 vReliefUv;',
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
vec4 relief = texture2D(uRelief, vReliefUv);
vec4 biome = texture2D(uBiome, vReliefUv);
diffuseColor.rgb = mix(diffuseColor.rgb, biome.rgb, uBiomeMix * biome.a);
float reliefSnow = smoothstep(0.42, 0.66, relief.g) * uReliefSnow;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 1.0), reliefSnow);
diffuseColor.rgb *= clamp(1.0 + (relief.r * 2.0 - 1.0) * 1.3, 0.22, 1.7);`,
      );
  };
  material.customProgramCacheKey = () => `relief-${snow}-${biome}`;
  return material;
}
