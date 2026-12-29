import { characterOf } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import type { ReactNode } from 'react';
import { politicianFor } from '../../../components/illustrations/portraits/portraits.js';
import { useGameImage } from '../../../hooks/useGameImage.js';

const portraitOf = (id: string): string =>
  characterOf(id)?.group === 'president' ? `portrait_${politicianFor(id)}_neutral` : `personaje_${id}`;

interface Props {
  game: Pick<ConquestState, 'character' | 'scenarioId'>;
  fallback: ReactNode;
}

/** The face of whoever the player chose to be; older games, which did not ask, go by their scenario. */
export function HeroFace({ game, fallback }: Props) {
  const url = useGameImage(portraitOf(game.character ?? game.scenarioId ?? ''));
  return url ? <img src={url} className="piece-face" width={44} height={44} alt="" /> : fallback;
}
