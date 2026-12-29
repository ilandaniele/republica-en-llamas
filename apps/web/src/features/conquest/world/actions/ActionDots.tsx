import { turnActions } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { useTranslation } from 'react-i18next';

/** The turn's actions as dots: full while they are left. */
export function ActionDots({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const total = Math.max(turnActions(game), game.actionPoints);
  return (
    <span className="action-dots">
      <span className="sr-only">{t('conquest.world.ui.actionsLeft', { count: game.actionPoints })}</span>
      {Array.from({ length: total }, (_, index) => (
        <span key={index} data-left={index < game.actionPoints} aria-hidden="true" />
      ))}
    </span>
  );
}
