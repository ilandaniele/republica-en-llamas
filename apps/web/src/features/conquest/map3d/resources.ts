import { useEffect, useMemo } from 'react';
import {
  BoxGeometry,
  CanvasTexture,
  ConeGeometry,
  MeshStandardMaterial,
  NearestFilter,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three';
import type { ConquestForce } from '@republica/game-engine';
import { FORCE_BADGE } from '../map/warMarks.js';
import { createRelief } from './relief.js';
import type { ReliefUniforms } from './relief.js';

interface Disposable {
  dispose(): void;
}

/** Frees GPU buffers the renderer allocated for objects we created by hand. */
export function useDisposable<T extends Disposable>(value: T): T {
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

/** UCR keeps the red-and-white stripes of the 2D map and legend. */
function createStripes(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 12;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fdf2f2';
  context.fillRect(0, 0, 12, 12);
  context.fillStyle = '#e5484d';
  for (let offset = -12; offset < 24; offset += 6) {
    context.beginPath();
    context.moveTo(offset, 12);
    context.lineTo(offset + 4, 12);
    context.lineTo(offset + 16, 0);
    context.lineTo(offset + 12, 0);
    context.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(7, 7);
  texture.magFilter = NearestFilter;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export interface MapResources {
  stripes: CanvasTexture;
  relief: ReliefUniforms;
  pawn: ConeGeometry;
  pawnMaterials: Record<ConquestForce, MeshStandardMaterial>;
  house: BoxGeometry;
  roof: ConeGeometry;
  keep: BoxGeometry;
  houseMaterial: MeshStandardMaterial;
  roofMaterial: MeshStandardMaterial;
}

/** Shared by every province so 24 blocks reuse the textures, one pawn mesh and four materials. */
export function useMapResources(): MapResources {
  const resources = useMemo<MapResources>(
    () => ({
      stripes: createStripes(),
      relief: createRelief(),
      pawn: new ConeGeometry(0.055, 0.17, 5).translate(0, 0.085, 0),
      pawnMaterials: Object.fromEntries(
        Object.entries(FORCE_BADGE).map(([force, { text }]) => [
          force,
          new MeshStandardMaterial({ color: text, roughness: 0.6, flatShading: true }),
        ]),
      ) as Record<ConquestForce, MeshStandardMaterial>,
      house: new BoxGeometry(0.07, 0.06, 0.085).translate(0, 0.03, 0),
      roof: new ConeGeometry(0.065, 0.055, 4)
        .rotateY(Math.PI / 4)
        .scale(1, 1, 1.25)
        .translate(0, 0.087, 0),
      keep: new BoxGeometry(0.05, 0.17, 0.05).translate(0, 0.085, 0),
      houseMaterial: new MeshStandardMaterial({ color: '#e6d9bf', roughness: 0.85, flatShading: true }),
      roofMaterial: new MeshStandardMaterial({ color: '#a24d36', roughness: 0.8, flatShading: true }),
    }),
    [],
  );
  useEffect(
    () => () => {
      resources.stripes.dispose();
      resources.relief.uRelief.value.dispose();
      resources.pawn.dispose();
      for (const part of [
        resources.house,
        resources.roof,
        resources.keep,
        resources.houseMaterial,
        resources.roofMaterial,
      ])
        part.dispose();
      Object.values(resources.pawnMaterials).forEach((material) => material.dispose());
    },
    [resources],
  );
  return resources;
}
