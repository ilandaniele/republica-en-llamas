import { Vector3 } from 'three';
import type { Object3D } from 'three';
import type { PieceId } from '../../world/mapWorld.js';

const figures = new Map<PieceId, Object3D>();
const walking = new Set<PieceId>();

/** Keeps the figure of a piece at hand, to know where it is drawn; for the `ref` of its group. */
export const keepFigure = (id: PieceId) => (figure: Object3D | null) => {
  if (figure) figures.set(id, figure);
  return () => figures.delete(id);
};

/** Where a piece is drawn right now, beside another one or half way through a march. */
export const spotOfPiece = (id: PieceId): Vector3 | null =>
  figures.get(id)?.getWorldPosition(new Vector3()) ?? null;

/** How many times its own size a piece is drawn at. */
export const scaleOfPiece = (id: PieceId): number => figures.get(id)?.getWorldScale(new Vector3()).y ?? 1;

export const markWalking = (id: PieceId, isWalking: boolean) =>
  isWalking ? walking.add(id) : walking.delete(id);
export const isPieceWalking = (id: PieceId): boolean => walking.has(id);
