import { characterOf } from '@republica/game-engine';
import type { ReactNode } from 'react';
import { politicianFor } from '../../../components/illustrations/portraits/portraits.js';
import { useGameImage } from '../../../hooks/useGameImage.js';

const portraitOf = (id: string): string =>
  characterOf(id)?.group === 'president' ? `portrait_${politicianFor(id)}_neutral` : `personaje_${id}`;

/** The face of whoever the player chose to be; older games, which did not ask, keep the plain figure. */
export function HeroFace({ id = '', fallback }: { id?: string | undefined; fallback: ReactNode }) {
  const url = useGameImage(portraitOf(id));
  return url ? <img src={url} className="piece-face" width={44} height={44} alt="" /> : fallback;
}
