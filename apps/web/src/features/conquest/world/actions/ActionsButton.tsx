import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import { ActionDots } from './ActionDots.js';

/** The way to everything an action can be spent on, with the ones left. */
export function ActionsButton({ game, onClick }: { game: ConquestState; onClick: () => void }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      className="conquest-button piece-actions"
      data-tone={game.actionPoints > 0 ? 'primary' : undefined}
      onClick={onClick}
    >
      <Icon name="bolt" />
      <span>{t('conquest.play.actionsButton')}</span>
      <ActionDots game={game} />
    </button>
  );
}
