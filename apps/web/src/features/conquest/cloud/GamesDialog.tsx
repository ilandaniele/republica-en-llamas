import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { MAX_SAVED_GAMES, savedGameOf } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { Modal } from '../../../components/Modal.js';
import { SAVED_GAMES_LISTS, useSavedGames } from '../../../hooks/useSavedGames.js';
import type { AccountGame } from '../../../hooks/useSavedGames.js';
import { useConquestStore } from '../conquestStore.js';
import { deleteOpenGame, openSavedGame } from './cloudSync.js';
import { conquestSaveApi } from './cloudApi.js';
import { GameCard } from './GameCard.js';
import type { ListedGame } from './GameCard.js';
import './games.css';

interface Props {
  /** Shown only if there is some other game to choose. */
  isOffer: boolean;
  onClose: () => void;
  onNew: () => void;
}

const isAccountGame = (game: ListedGame): game is AccountGame => 'revision' in game;

/** The games of the account, each with the face it is played with, and the way to a new one. */
export function GamesDialog({ isOffer, onClose, onNew }: Props) {
  const { t } = useTranslation();
  const client = useQueryClient();
  const open = useConquestStore((s) => s.game);
  const { data: saved = [], isPending, isError } = useSavedGames();
  const choose = useMutation({ mutationFn: openSavedGame, onSuccess: onClose });
  const remove = useMutation({
    mutationFn: (game: ListedGame) =>
      isAccountGame(game) ? conquestSaveApi.remove(game.revision) : deleteOpenGame(),
    onSettled: () => client.invalidateQueries({ queryKey: SAVED_GAMES_LISTS }),
  });
  const others = saved.filter(({ id }) => id !== open?.seed);
  if (isOffer && others.length === 0) return null;
  const games: ListedGame[] = open ? [savedGameOf(open), ...others] : others;
  const isFull = games.length >= MAX_SAVED_GAMES;
  const isBusy = choose.isPending || remove.isPending;
  return (
    <div className="conquest-screen conquest-backdrop conquest-conflict">
      <Modal className="conquest-dialog games-dialog" aria-labelledby="games-title" onEscape={onClose}>
        <header className="games-header">
          <h2 id="games-title" className="conquest-dialog-title">
            {t('conquest.games.title')}
          </h2>
          <button
            type="button"
            className="games-close"
            aria-label={t('conquest.games.close')}
            onClick={onClose}
          >
            <Icon name="x" />
          </button>
        </header>
        <ul className="games-list" aria-busy={isPending || isBusy}>
          {games.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              isBusy={isBusy}
              onOpen={() => (isAccountGame(game) ? choose.mutate(game.id) : onClose())}
              onDelete={() => remove.mutate(game)}
            />
          ))}
          <li className="game-card game-card-new">
            <button type="button" className="game-card-open" disabled={isFull || isBusy} onClick={onNew}>
              <span className="game-face">
                <Icon name="plus" />
              </span>
              <span className="game-card-text">
                <strong>{t('conquest.games.new')}</strong>
                <span>{t(isFull ? 'conquest.games.full' : 'conquest.games.newHint')}</span>
              </span>
            </button>
          </li>
        </ul>
        {(isError || choose.isError || remove.isError) && (
          <p role="alert" className="games-error">
            {t(isError ? 'conquest.games.listFailed' : 'conquest.games.failed')}
          </p>
        )}
      </Modal>
    </div>
  );
}
