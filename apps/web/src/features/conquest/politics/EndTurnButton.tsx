import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mustVote } from '@republica/game-engine';
import type { ConquestBallot, ConquestState } from '@republica/game-engine';
import { useConquestStore } from '../conquestStore.js';
import { BallotDialog } from './BallotDialog.js';

/** Closes the turn; on election turns the way out goes through the voting booth. */
export function EndTurnButton({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const act = useConquestStore((s) => s.act);
  const endTurn = useConquestStore((s) => s.endTurn);
  const [voting, setVoting] = useState(false);
  const votes = mustVote(game);
  const isBlocked =
    !!game.world?.cards.length || !!game.pendingEvent || !!game.presidency?.cardId || game.isOver;
  const vote = (ballot: ConquestBallot) => {
    act({ type: 'cast_vote', ballot });
    endTurn();
  };
  return (
    <>
      <button
        type="button"
        className="conquest-button conquest-end-turn"
        data-tone="end"
        data-early={game.actionPoints > 0 && !isBlocked}
        disabled={isBlocked}
        onClick={votes ? () => setVoting(true) : endTurn}
      >
        <span>
          {t(votes ? 'conquest.vote.go' : 'conquest.action.endTurn')}
          {game.actionPoints > 0 && !isBlocked && (
            <small aria-hidden="true">{t('conquest.help.actionsLeft', { count: game.actionPoints })}</small>
          )}
        </span>
      </button>
      {voting && <BallotDialog game={game} onVote={vote} onClose={() => setVoting(false)} />}
    </>
  );
}
