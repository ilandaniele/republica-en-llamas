import type { ReactNode } from 'react';
import { useGameImage } from '../../../hooks/useGameImage.js';
import { faceImage } from './faces.js';
import type { Played } from './faces.js';

/** The face of whoever the player chose to be. */
export function HeroFace({ game, fallback }: { game: Played; fallback: ReactNode }) {
  const url = useGameImage(faceImage(game));
  return url ? <img src={url} className="piece-face" width={44} height={44} alt="" /> : fallback;
}
