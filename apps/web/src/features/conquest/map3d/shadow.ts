import {
  DataTexture,
  LinearFilter,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  RedFormat,
  Vector3,
} from 'three';
import type { BufferGeometry } from 'three';

const TEXELS = 32;
const DARKNESS = 0.5;
/** The sun is in the north-west: shadows fall a little to the south-east of what casts them. */
const FALL = { x: 0.07, z: 0.06 } as const;
/** The soft edge reaches past the footprint of the model. */
const SPREAD = 1.45;
/** Tall models keep a shadow at their foot instead of one as wide as they look from the side. */
const LIFT = 0.0012;

/** A soft round spot, dark in the middle. */
function spot(): DataTexture {
  const data = new Uint8Array(TEXELS * TEXELS);
  for (let i = 0; i < data.length; i++) {
    const x = ((i % TEXELS) + 0.5) / TEXELS - 0.5;
    const y = (Math.floor(i / TEXELS) + 0.5) / TEXELS - 0.5;
    const edge = Math.max(0, 1 - 2 * Math.hypot(x, y));
    data[i] = 255 * Math.min(1, edge * 1.9) ** 1.5;
  }
  const texture = new DataTexture(data, TEXELS, TEXELS, RedFormat);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export const SHADOW_GEOMETRY = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export const SHADOW_MATERIAL = new MeshBasicMaterial({
  color: '#0c1209',
  transparent: true,
  opacity: DARKNESS,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -4,
  polygonOffsetUnits: -4,
});
SHADOW_MATERIAL.onBeforeCompile = (shader) => {
  shader.uniforms.uSpot = { value: spot() };
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vSpot;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = uv;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform sampler2D uSpot;\nvarying vec2 vSpot;')
    .replace('#include <map_fragment>', 'diffuseColor.a *= texture2D(uSpot, vSpot).r;');
};

const fits = new WeakMap<BufferGeometry, Matrix4>();

/** Lays the unit spot under the footprint of a model. */
export function shadowUnder(geometry: BufferGeometry): Matrix4 {
  let fit = fits.get(geometry);
  if (!fit) {
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox!;
    const size = new Vector3().subVectors(max, min);
    fit = new Matrix4()
      .makeScale(size.x * SPREAD, 1, size.z * SPREAD)
      .setPosition((min.x + max.x) / 2 + size.y * FALL.x, LIFT, (min.z + max.z) / 2 + size.y * FALL.z);
    fits.set(geometry, fit);
  }
  return fit;
}
