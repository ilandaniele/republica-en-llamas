import { useTranslation } from 'react-i18next';
import type { SavedGame } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { officeName } from '../labels.js';
import { useConfirmStep } from '../useConfirmStep.js';
import { GameFace } from './GameFace.js';

export interface ListedGame extends SavedGame {
  /** Missing in the game this browser has open. */
  updatedAt?: string;
}

interface Props {
  game: ListedGame;
  isBusy: boolean;
  onOpen: () => void;
  onDelete: () => void;
}

function useGameStatus({ updatedAt, isOver }: ListedGame): string {
  const { t, i18n } = useTranslation();
  if (isOver) return t('conquest.games.over');
  if (!updatedAt) return t('conquest.games.open');
  return new Date(updatedAt).toLocaleString(i18n.language, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function GameCard({ game, isBusy, onOpen, onDelete }: Props) {
  const { t } = useTranslation();
  const { confirming, trigger, cancel, toggle, close } = useConfirmStep();
  const status = useGameStatus(game);
  const { name, turn, office } = game;
  if (confirming) {
    const question = t('conquest.games.deleteQuestion', { name });
    return (
      <li className="game-card game-card-question" role="group" aria-label={question}>
        <p>{question}</p>
        <button ref={cancel} type="button" className="conquest-button" onClick={close}>
          {t('conquest.partyDialog.cancel')}
        </button>
        <button
          type="button"
          className="conquest-button conquest-link-danger"
          disabled={isBusy}
          onClick={onDelete}
        >
          {t('conquest.games.delete')}
        </button>
      </li>
    );
  }
  return (
    <li className="game-card" data-open={!game.updatedAt || undefined}>
      <button type="button" className="game-card-open" disabled={isBusy} onClick={onOpen}>
        <GameFace game={game} />
        <span className="game-card-text">
          <strong>{name}</strong>
          <span>{t('conquest.games.summary', { office: officeName(t, office), turn })}</span>
          <span className="game-card-status">{status}</span>
        </span>
      </button>
      <button
        ref={trigger}
        type="button"
        className="game-card-delete"
        aria-label={t('conquest.games.deleteLabel', { name })}
        disabled={isBusy}
        onClick={toggle}
      >
        <Icon name="trash" />
      </button>
    </li>
  );
}
