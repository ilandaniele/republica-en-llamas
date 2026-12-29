import type { FieldUnitType } from '@republica/game-engine';
import type { MapPiece } from './mapWorld.js';

const folder = `${import.meta.env.BASE_URL}units/`;

/** A photograph of the unit, for cards and lists. */
export const unitPhoto = (type: FieldUnitType): string => `${folder}photo-${type}.webp`;

/** The metal token that stands for a piece on the flat map. */
export const pieceToken = (look: MapPiece['look']): string => `${folder}token-${look}.webp`;
