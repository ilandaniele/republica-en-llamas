import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mustVote } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { useConquestStore } from '../conquestStore.js';
import { BallotDialog } from './BallotDialog.js';

/** Closes the turn; on election turns the way out goes through the voting booth. */
export function EndTurnButton({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const endTurn = useConquestStore((s) => s.endTurn);
  const [voting, setVoting] = useState(false);
  const votes = mustVote(game);
  return (
    <>
      <button
        type="button"
        className="conquest-button conquest-end-turn"
        data-tone="primary"
        disabled={!!game.pendingEvent || !!game.presidency?.cardId || game.isOver}
        onClick={votes ? () => setVoting(true) : endTurn}
      >
        {t(votes ? 'conquest.vote.go' : 'conquest.action.endTurn')}
      </button>
      {voting && <BallotDialog game={game} onClose={() => setVoting(false)} />}
    </>
  );
}
