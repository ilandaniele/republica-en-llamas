import { useTranslation } from 'react-i18next';
import { atomOf, isInDanger } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { cellName } from '../worldLabels.js';

/** A missile in the air: where it lands and whether the player is under it. */
export function IncomingNotice({
  game,
  className = 'atom-warning',
}: {
  game: ConquestState;
  className?: string;
}) {
  const { t } = useTranslation();
  const { incoming } = atomOf(game);
  if (!incoming || game.isOver) return null;
  return (
    <p className={className} role="status">
      {t(`conquest.atom.${isInDanger(game) ? 'incomingHere' : 'incomingAway'}`, {
        place: cellName(t, incoming.cell),
      })}
    </p>
  );
}
