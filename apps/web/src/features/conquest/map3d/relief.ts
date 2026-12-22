import { DataTexture, LinearFilter, RGBAFormat, SRGBColorSpace, TextureLoader, Vector4 } from 'three';
import type { Material, Texture, WebGLProgramParametersWithUniforms } from 'three';
import { DETAIL_BOUNDS, TERRAIN_BOUNDS, getTerrain } from '../map/terrain.js';
import { terrainBiome } from '../map/terrainImages.js';
import { GROUND_DETAIL_FRAGMENT, GROUND_DETAIL_VERTEX } from './groundDetail.js';
import { WORLD_SCALE, toWorld } from './world.js';

const MAX_ELEVATION = 7000;
/** Satellite-style ground rendered in Blender by art/blender/terrain_bake.py over the same raster. */
const DETAIL_URL = '/textures/terrain-argentina.jpg';
const CONTINENT_URL = '/textures/terrain.jpg';

export interface ReliefUniforms {
  uRelief: { value: DataTexture };
  /** Natural vegetation colour of each cell, the same tint as the 2D map. */
  uBiome: { value: DataTexture };
  /** World x and z of the raster origin, then 1 / world width and 1 / world depth. */
  uReliefRect: { value: Vector4 };
  /** Baked ground colour and light of the continent; replaces the biome tint once loaded. */
  uSatellite: { value: Texture };
  uSatelliteMix: { value: number };
  /** The same ground, sharper, over Argentina: its origin and 1 / size in raster coordinates. */
  uDetail: { value: Texture };
  uDetailMix: { value: number };
  uDetailRect: { value: Vector4 };
  /** Where people have worn the ground: towns in red, roads and yards in green. */
  uMarks: { value: Texture };
  uMarksMix: { value: number };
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
  return {
    uRelief: { value: texture },
    uBiome: { value: biomeTexture },
    uReliefRect: { value: rect },
    uSatellite: { value: biomeTexture },
    uSatelliteMix: { value: 0 },
    uDetail: { value: biomeTexture },
    uDetailMix: { value: 0 },
    uMarks: { value: texture },
    uMarksMix: { value: 0 },
    uDetailRect: {
      value: new Vector4(
        (DETAIL_BOUNDS.x - TERRAIN_BOUNDS.x) / TERRAIN_BOUNDS.width,
        (DETAIL_BOUNDS.y - TERRAIN_BOUNDS.y) / TERRAIN_BOUNDS.height,
        TERRAIN_BOUNDS.width / DETAIL_BOUNDS.width,
        TERRAIN_BOUNDS.height / DETAIL_BOUNDS.height,
      ),
    },
  };
}

/** Paints towns, yards and roads on the ground. */
export function showGroundMarks(relief: ReliefUniforms, marks: Texture) {
  relief.uMarks.value = marks;
  relief.uMarksMix.value = 1;
}

/** Streams the baked ground in after the map is up; the biome tint shows until then. */
export function loadSatellite(relief: ReliefUniforms, onLoad: () => void): () => void {
  let cancelled = false;
  const load = (url: string, image: { value: Texture }, mix: { value: number }) =>
    new TextureLoader().load(url, (texture) => {
      if (cancelled) return texture.dispose();
      texture.flipY = false;
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
      image.value = texture;
      mix.value = 1;
      onLoad();
    });
  load(DETAIL_URL, relief.uDetail, relief.uDetailMix);
  load(CONTINENT_URL, relief.uSatellite, relief.uSatelliteMix);
  return () => {
    cancelled = true;
  };
}

export const RELIEF_VERTEX = /* glsl */ `
uniform vec4 uReliefRect;
varying vec2 vReliefUv;
vec2 reliefUv(vec4 world) {
  return (world.xz - uReliefRect.xy) * uReliefRect.zw;
}
`;

const GROUND_FRAGMENT = /* glsl */ `
#define DETAIL_FADE 0.06
/** How much more of the real ground shows through the party colour up close. */
#define CLOSE_GROUND 0.22
uniform sampler2D uRelief;
uniform sampler2D uBiome;
uniform sampler2D uSatellite;
uniform float uSatelliteMix;
uniform sampler2D uDetail;
uniform float uDetailMix;
uniform vec4 uDetailRect;
uniform sampler2D uMarks;
uniform float uMarksMix;
uniform float uReliefSnow;
uniform float uBiomeMix;
varying vec2 vReliefUv;
`;

/**
 * Lays the biome tint, hillshade and snow over a standard material, so party colours keep their hue
 * but sit on real-looking ground. One shader program is shared by every province.
 */
export function withRelief<T extends Material>(
  material: T,
  relief: ReliefUniforms,
  snow = 0.55,
  biome = 0.55,
): T {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, relief, { uReliefSnow: { value: snow }, uBiomeMix: { value: biome } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${RELIEF_VERTEX}${GROUND_DETAIL_VERTEX}`)
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xz;\nvReliefUv = reliefUv(vec4(vGround.x, 0.0, vGround.y, 1.0));',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${GROUND_FRAGMENT}${GROUND_DETAIL_FRAGMENT}`)
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
vec4 relief = texture2D(uRelief, vReliefUv);
vec4 biome = texture2D(uBiome, vReliefUv);
vec2 detailUv = (vReliefUv - uDetailRect.xy) * uDetailRect.zw;
vec2 inside = smoothstep(vec2(0.0), vec2(DETAIL_FADE), detailUv) * smoothstep(vec2(0.0), vec2(DETAIL_FADE), 1.0 - detailUv);
float detail = inside.x * inside.y * uDetailMix;
float baked = mix(uSatelliteMix, 1.0, detail);
vec3 ground = mix(biome.rgb, texture2D(uSatellite, vReliefUv).rgb * 1.15, uSatelliteMix);
ground = mix(ground, texture2D(uDetail, detailUv).rgb * 1.15, detail);
float eyeDistance = length(vViewPosition);
float groundMix = uBiomeMix + CLOSE_GROUND * (1.0 - uBiomeMix) * (1.0 - smoothstep(3.0, 9.0, eyeDistance));
diffuseColor.rgb = mix(diffuseColor.rgb, ground, groundMix * biome.a) * groundDetail(relief.g, eyeDistance);
float reliefSnow = smoothstep(0.42, 0.66, relief.g) * uReliefSnow * (1.0 - 0.6 * baked);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 1.0), reliefSnow);
vec4 worn = wornGround(texture2D(uMarks, vReliefUv).rg * uMarksMix, eyeDistance);
diffuseColor.rgb = mix(diffuseColor.rgb, worn.rgb, worn.a);
float reliefLight = mix(1.3, 0.7, baked) * (1.0 - 0.6 * worn.a);
diffuseColor.rgb *= clamp(1.0 + (relief.r * 2.0 - 1.0) * reliefLight, 0.22, 1.7);`,
      );
  };
  material.customProgramCacheKey = () => `relief-${snow}-${biome}`;
  return material;
}
