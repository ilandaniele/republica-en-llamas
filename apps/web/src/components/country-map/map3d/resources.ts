import { useEffect, useMemo } from 'react';
import { CanvasTexture, ConeGeometry, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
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

/** Draws a texture in main memory: Chrome on Android can hand a canvas of the graphics card over still blank. */
export function textureContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  return canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
}

const STRIPE_TILE = 128;

/** UCR keeps the red-and-white stripes of the 2D map and legend. */
function createStripes(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = STRIPE_TILE;
  const context = textureContext(canvas);
  context.scale(STRIPE_TILE / 12, STRIPE_TILE / 12);
  context.fillStyle = '#f0b9b2';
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
  texture.anisotropy = 8;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export interface MapResources {
  stripes: CanvasTexture;
  relief: ReliefUniforms;
  pawn: ConeGeometry;
  pawnMaterials: Record<ConquestForce, MeshStandardMaterial>;
}

/** Shared by every province so 24 blocks reuse the textures, one pawn mesh and its materials. */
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
    }),
    [],
  );
  useEffect(
    () => () => {
      resources.stripes.dispose();
      resources.relief.uRelief.value.dispose();
      resources.pawn.dispose();
      Object.values(resources.pawnMaterials).forEach((material) => material.dispose());
    },
    [resources],
  );
  return resources;
}
