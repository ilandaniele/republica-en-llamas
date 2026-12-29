import type { BufferGeometry } from 'three';
import { MAP_PROVINCES } from '../../palette.js';
import { adoptLand, neighbourGeometry, provinceGeometry } from '../geometry.js';
import type { Box } from './box.js';
import { packSurface, unpackSurface } from './surface.js';

const PROVINCE = 'land/';
const NEIGHBOURS = 'neighbours';

/** The land of the map, finished: run when the site is built, so no phone has to work it out. */
export function packLand(): Map<string, Uint8Array> {
  const files = new Map([[NEIGHBOURS, packSurface(neighbourGeometry())]]);
  for (const id of MAP_PROVINCES.keys()) files.set(PROVINCE + id, packSurface(provinceGeometry(id)));
  return files;
}

export function unpackLand(box: Box) {
  const provinces = new Map<string, BufferGeometry>();
  for (const id of MAP_PROVINCES.keys()) provinces.set(id, unpackSurface(box.get(PROVINCE + id)!));
  adoptLand(provinces, unpackSurface(box.get(NEIGHBOURS)!));
}
