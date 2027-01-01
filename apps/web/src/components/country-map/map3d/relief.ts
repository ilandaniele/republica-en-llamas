import {
  DataTexture,
  ImageBitmapLoader,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RGBAFormat,
  RedFormat,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  Vector4,
} from 'three';
import type { Material, WebGLProgramParametersWithUniforms, WebGLRenderer } from 'three';
import { DETAIL_BOUNDS, TERRAIN_BOUNDS, getTerrain } from '../map/terrain.js';
import { terrainBiome } from '../map/terrainImages.js';
import { SKY } from './graphics/sky.js';
import { GROUND_DETAIL_FRAGMENT, GROUND_DETAIL_VERTEX } from './groundDetail.js';
import { initialQuality } from './graphics/quality.js';
import { paintProvinceEdges } from './provinceEdges.js';
import { finish } from './steps.js';
import type { Steps } from './steps.js';
import { WORLD_SCALE, toWorld } from './world.js';
import { REACH_SIZE, reachRect } from './world/reachGrid.js';

const MAX_ELEVATION = 7000;
/** Texture steps per map unit of the distance to the sea. */
const SHORE_STEPS = 16;
/** The camera looks along the ground: without this it blurs a little way off. */
const GROUND_ANISOTROPY = 4;
/** The grain fades before it blurs, and is read many times for each pixel. */
const GRAIN_ANISOTROPY = 2;
/** Satellite colours lit in Blender by art/blender/terrain_bake.py over the same raster. */
const DETAIL_URL = '/textures/terrain-argentina.webp';
const CONTINENT_URL = '/textures/terrain.webp';
/** Rock, woods and farmland over the same area as the detailed ground. */
const COVER_URL = '/textures/terrain-cover.webp';
const GRAIN_URL = '/textures/ground-grain.webp';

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
  uCover: { value: Texture };
  /** Seamless close-up texture: grass, rock and tree crowns, one per channel. */
  uGrain: { value: Texture };
  uGrainMix: { value: number };
  /** Distance to the nearest provincial border, over the same area as the detailed ground. */
  uEdges: { value: DataTexture };
  /** Living world: cells the picked piece gets to today, one texel each. */
  uReach: { value: DataTexture };
  uReachRect: { value: Vector4 };
  uReachMix: { value: number };
  /** How much of the land lies under the grey frost of a nuclear winter. */
  uFrost: { value: number };
  /** 1 while the colours of the provinces tell a figure: they cover the land instead of marking its borders. */
  uLens: { value: number };
}

function rasterTexture(data: Uint8Array, cols: number, rows: number): DataTexture {
  const texture = new DataTexture(data, cols, rows, RGBAFormat);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function reachTexture(): DataTexture {
  const { cols, rows } = REACH_SIZE;
  const texture = new DataTexture(new Uint8Array(cols * rows), cols, rows, RedFormat);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.unpackAlignment = 1;
  return texture;
}

interface ReliefRasters {
  relief: Uint8Array<ArrayBuffer>;
  biome: Uint8Array<ArrayBuffer>;
}

let rasters: ReliefRasters | null = null;

/** Rows painted before letting the page breathe. */
const ROWS_AT_ONCE = 20;

/** The pictures the relief textures are made of, painted once. */
export function* reliefRasterSteps(): Steps<ReliefRasters> {
  if (rasters) return rasters;
  const terrain = getTerrain();
  const { cols, land, shade, elevation, coast, shore } = terrain;
  const relief = new Uint8Array(land.length * 4);
  const biome = new Uint8Array(land.length * 4);
  for (let i = 0; i < land.length; i++) {
    relief[i * 4] = (shade[i]! + 1) * 127.5;
    relief[i * 4 + 1] = (Math.min(elevation[i]!, MAX_ELEVATION) / MAX_ELEVATION) * 255;
    relief[i * 4 + 2] = Math.min(coast[i]!, 255);
    relief[i * 4 + 3] = land[i] ? Math.min(SHORE_STEPS * shore[i]!, 255) : 0;
    if (land[i]) biome.set([...terrainBiome(terrain, i), 255], i * 4);
    if (i % (cols * ROWS_AT_ONCE) === 0) yield;
  }
  rasters = { relief, biome };
  return rasters;
}

/**
 * The terrain raster as a texture: R hillshade, G elevation, B distance to the coast (map units),
 * A distance from the land to the sea. Province, neighbour and sea shaders all read it.
 */
export function createRelief(): ReliefUniforms {
  const { cols, rows } = getTerrain();
  const { relief, biome } = finish(reliefRasterSteps());
  const texture = rasterTexture(relief, cols, rows);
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
    uCover: { value: texture },
    uGrain: { value: texture },
    uGrainMix: { value: 0 },
    uEdges: { value: paintProvinceEdges() },
    uReach: { value: reachTexture() },
    uReachRect: { value: new Vector4(...reachRect()) },
    uReachMix: { value: 0 },
    uFrost: { value: 0 },
    uLens: { value: 0 },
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

const FROST = [0, 0.25, 0.55, 0.85] as const;

/** Greys the land, from a clear day (0) to the worst of the winter (3). */
export function coverWithFrost(relief: ReliefUniforms, stage: 0 | 1 | 2 | 3) {
  relief.uFrost.value = FROST[stage];
}

export function showLens(relief: ReliefUniforms, isOn: boolean) {
  relief.uLens.value = Number(isOn);
}

/** Paints towns, yards and roads on the ground. */
export function showGroundMarks(relief: ReliefUniforms, marks: Texture) {
  relief.uMarks.value = marks;
  relief.uMarksMix.value = 1;
}

/** Decoded away from the page, which a picture this large would freeze, and with nothing done to its colours. */
const AS_STORED: ImageBitmapOptions = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };

/** Asks for the pictures of the ground ahead of time, so they are at hand when the scene wants them. */
export function prefetchGround() {
  for (const url of [DETAIL_URL, CONTINENT_URL]) void fetch(url, { priority: 'low' }).catch(() => undefined);
}

/** Streams the baked ground in after the map is up; the biome tint shows until then. */
export function loadSatellite(relief: ReliefUniforms, onLoad: () => void): () => void {
  let cancelled = false;
  const load = (url: string, use: (texture: Texture) => void, anisotropy = GROUND_ANISOTROPY) =>
    new ImageBitmapLoader().setOptions(AS_STORED).load(url, (picture) => {
      if (cancelled) return picture.close();
      const texture = new Texture(picture);
      texture.flipY = false;
      texture.anisotropy = anisotropy;
      use(texture);
      texture.needsUpdate = true;
      onLoad();
    });
  load(DETAIL_URL, (texture) => {
    texture.colorSpace = SRGBColorSpace;
    relief.uDetail.value = texture;
    relief.uDetailMix.value = 1;
  });
  load(CONTINENT_URL, (texture) => {
    texture.colorSpace = SRGBColorSpace;
    relief.uSatellite.value = texture;
    relief.uSatelliteMix.value = 1;
  });
  load(COVER_URL, (cover) => {
    const useGrain = (grain: Texture) => {
      grain.colorSpace = NoColorSpace;
      grain.wrapS = grain.wrapT = RepeatWrapping;
      grain.minFilter = LinearMipmapLinearFilter;
      relief.uCover.value = cover;
      relief.uGrain.value = grain;
      relief.uGrainMix.value = 1;
    };
    load(GRAIN_URL, useGrain, GRAIN_ANISOTROPY);
  });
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
uniform sampler2D uRelief;
uniform sampler2D uBiome;
uniform sampler2D uSatellite;
uniform float uSatelliteMix;
uniform sampler2D uDetail;
uniform float uDetailMix;
uniform vec4 uDetailRect;
uniform sampler2D uMarks;
uniform float uMarksMix;
uniform sampler2D uCover;
uniform sampler2D uEdges;
uniform float uParty;
uniform float uLens;
uniform sampler2D uReach;
uniform vec4 uReachRect;
uniform float uReachMix;
uniform float uFrost;
varying vec2 vReliefUv;

/** The baked ground: the sharper picture over Argentina, that of the continent around it and the biome until they load. */
vec3 groundPicture(vec2 detailUv, float detail, float shade) {
  vec3 sharp = texture2D(uDetail, detailUv).rgb;
  vec2 across = dFdx(vReliefUv);
  vec2 down = dFdy(vReliefUv);
  if (detail == 1.0) return sharp;
  vec3 wide = textureGrad(uSatellite, vReliefUv, across, down).rgb;
  if (uSatelliteMix < 1.0)
    wide = mix(textureLod(uBiome, vReliefUv, 0.0).rgb * clamp(1.0 + (shade * 2.0 - 1.0) * 1.3, 0.22, 1.7), wide, uSatelliteMix);
  return mix(wide, sharp, detail);
}

/** How much of the party colour lies on the ground: a band along the border and a veil that lifts up close. */
float partyShare(vec2 detailUv, float distance) {
  float fromBorder = texture2D(uEdges, detailUv).r;
  float far = smoothstep(6.0, 30.0, distance);
  float band = 1.0 - smoothstep(0.0, mix(0.3, 0.85, far), fromBorder);
  float veil = mix(0.02, 0.24, far);
  float stain = band * band * 0.5;
  return max(veil + stain, uLens * 0.6) * uParty;
}

/** Read between its cells, so the edge bends instead of following their corners. */
float reachAt(vec2 at) {
  vec2 uv = (at - uReachRect.xy) * uReachRect.zw;
  vec2 step = 0.6 / vec2(textureSize(uReach, 0));
  return 0.25 * (texture2D(uReach, uv + step).r + texture2D(uReach, uv - step).r
    + texture2D(uReach, uv + vec2(step.x, -step.y)).r + texture2D(uReach, uv + vec2(-step.x, step.y)).r);
}

/** A fine line that glows inwards where the day's march ends, and darker land beyond it. */
vec3 withReach(vec3 ground, vec2 at) {
  if (uReachMix == 0.0) return ground;
  float reach = reachAt(at);
  float inside = smoothstep(0.42, 0.58, reach);
  float core = 1.0 - smoothstep(0.4, 1.3, abs(reach - 0.5) / max(fwidth(reach), 0.002));
  float line = max(core * 0.85, inside * (1.0 - smoothstep(0.5, 0.62, reach)) * 0.22);
  vec3 beyond = mix(vec3(dot(ground, vec3(0.3, 0.59, 0.11))), ground, 0.7) * 0.72;
  vec3 lit = mix(beyond, ground * 1.1, inside);
  return mix(ground, mix(lit, vec3(0.62, 0.86, 1.0), line), uReachMix);
}
`;

/** The baked ground already has its light: the sun of the scene only has to add the shape of the great ranges. */
const FLATTENED_NORMAL = /* glsl */ `
#include <beginnormal_vertex>
vSlope = objectNormal;
objectNormal = normalize(mix(objectNormal, vec3(0.0, 1.0, 0.0), 0.72));
`;

/** Bends the light with the grain of the ground, so rock and grass have relief of their own. */
const GRAIN_NORMAL = /* glsl */ `
#include <normal_fragment_maps>
#ifdef FINE_GROUND
if (eyeDistance < 9.0) {
  float fine = 0.004 + eyeDistance * 0.0012;
  vec2 lean = vec2(
    grainAbove(vGround.xz + vec2(fine, 0.0), kind),
    grainAbove(vGround.xz + vec2(0.0, fine), kind)
  ) - grainAbove(vGround.xz, kind);
  lean *= uGrainMix * (1.0 - smoothstep(2.0, 10.0, eyeDistance));
  float relief = (0.45 + kind.y * 0.75) * (1.0 - snow * 0.7) * (1.0 - smoothstep(5.0, 9.0, eyeDistance));
  normal = normalize(normal - (viewMatrix * vec4(lean.x, 0.0, lean.y, 0.0)).xyz * relief);
}
#endif
`;

const CLOUDED_SUN = /* glsl */ `
#include <lights_fragment_end>
float clouded = cloudLight(vGround);
reflectedLight.directDiffuse *= clouded;
reflectedLight.directSpecular *= clouded;
`;

/**
 * Lays the real ground over a standard material. `party` is how strongly its own colour marks the land, along
 * the borders above all: 1 for the provinces and 0 abroad. One shader program is shared by every province.
 */
export function withRelief<T extends Material>(material: T, relief: ReliefUniforms, party = 1): T {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms, gl: WebGLRenderer) => {
    const fineness = initialQuality(gl) === 'high' ? '#define FINE_GROUND\n' : '';
    Object.assign(shader.uniforms, relief, SKY, { uParty: { value: party } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${RELIEF_VERTEX}${GROUND_DETAIL_VERTEX}`)
      .replace('#include <beginnormal_vertex>', FLATTENED_NORMAL)
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvReliefUv = reliefUv(vec4(vGround, 1.0));',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\n${fineness}${GROUND_FRAGMENT}${GROUND_DETAIL_FRAGMENT}`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
vec4 relief = texture2D(uRelief, vReliefUv);
vec2 detailUv = (vReliefUv - uDetailRect.xy) * uDetailRect.zw;
vec2 inside = smoothstep(vec2(0.0), vec2(DETAIL_FADE), detailUv) * smoothstep(vec2(0.0), vec2(DETAIL_FADE), 1.0 - detailUv);
float detail = inside.x * inside.y * uDetailMix;
float eyeDistance = length(vViewPosition);
vec3 ground = groundPicture(detailUv, detail, relief.r);
float steep = 1.0 - vSlope.y;
float lake = lakeAt(ground, steep) * detail;
vec3 cover = mix(vec3(0.0), texture2D(uCover, detailUv).rgb, detail);
vec3 kind = groundKind(cover, steep);
if (detail > 0.0) ground = unstained(ground, textureLod(uDetail, detailUv, 5.5).rgb, textureLod(uDetail, detailUv, 8.0).rgb, detail * kind.x * 0.75);
ground = richer(ground);
float shine = dot(ground, vec3(0.3, 0.59, 0.11));
float paleness = 1.0 - (max(ground.r, max(ground.g, ground.b)) - min(ground.r, min(ground.g, ground.b))) * 6.0;
float stone = kind.y * smoothstep(0.3, 0.6, steep) * 0.75;
if (stone > 0.0) ground = mix(ground, bedrock(vGround) * (0.45 + shine * 2.6), stone);
float moss = (kind.y * 0.6 + kind.z) * smoothstep(-0.2, 0.5, vSlope.z + 0.1) * smoothstep(0.42, 0.2, vGround.y) * 0.5;
if (moss > 0.01) ground = mix(ground, vec3(0.1, 0.15, 0.035) * (0.5 + shine * 3.0), moss * smoothstep(0.45, 0.7, fbm(vGround.xz * 9.0)));
ground *= farmland(vGround.xz, cover.b * kind.x, eyeDistance) * meadow(vGround.xz, kind, eyeDistance) * (1.0 + groundGrain(vGround, kind, eyeDistance));
float settled = smoothstep(0.2, 0.7, paleness) * smoothstep(0.1, 0.16, vGround.y);
if (settled > 0.0) settled *= smoothstep(0.16, 0.34, shine + (fbm(vGround.xz * 16.0) - 0.5) * 0.3);
float beach = 0.0;
if (relief.a < 0.36 && vGround.y < 0.05) {
  beach = (1.0 - smoothstep(0.08, 0.3, relief.a + (noise(vGround.xz * 30.0) - 0.5) * 0.12)) * (1.0 - smoothstep(0.02, 0.05, vGround.y));
  ground = mix(ground, mix(vec3(0.34, 0.27, 0.17), vec3(0.5, 0.42, 0.28), smoothstep(0.0, 0.14, relief.a)) * (0.8 + noise(vGround.xz * 160.0) * 0.3), beach * 0.85);
}
float snow = max(snowAt(vGround, steep), settled) * (1.0 - lake);
ground = mix(ground, snowLight(shine), snow);
ground = mix(ground, vec3(0.018, 0.095, 0.135), lake);
vec2 marks = texture2D(uMarks, vReliefUv).rg * uMarksMix;
if (max(marks.r, marks.g) >= 0.01) {
  vec4 worn = wornGround(marks, eyeDistance);
  ground = mix(ground, worn.rgb, worn.a);
}
float bare = dot(ground, vec3(0.3, 0.59, 0.11));
ground = mix(ground, vec3(0.66, 0.72, 0.78) * (0.5 + bare * 1.9), uFrost);
float groundLight = dot(ground, vec3(0.3, 0.59, 0.11));
vec3 party = diffuseColor.rgb * (0.35 + 2.1 * groundLight);
diffuseColor.rgb = withReach(mix(ground, party, partyShare(detailUv, eyeDistance) * (1.0 - snow * 0.5) * (1.0 - beach * 0.8)), vGround.xz);`,
      )
      .replace('#include <normal_fragment_maps>', GRAIN_NORMAL)
      .replace(
        '#include <roughnessmap_fragment>',
        'float roughnessFactor = mix(mix(mix(0.96, 0.8, kind.y), 0.5, snow), 0.35, max(lake, beach * (1.0 - smoothstep(0.03, 0.12, relief.a))));',
      )
      .replace('#include <lights_fragment_end>', CLOUDED_SUN);
  };
  material.customProgramCacheKey = () => 'relief';
  return material;
}
