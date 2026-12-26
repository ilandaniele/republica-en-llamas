import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MATCH_ACTIONS_PER_ROUND,
  electionPoll,
  findSeat,
  isSeatActive,
  isSeatAwaited,
  mustVote,
} from '@republica/game-engine';
import type { ConquestRoomView, ConquestState } from '@republica/game-engine';
import { BallotDialog } from '../politics/BallotDialog.js';
import { useOnlineStore } from './onlineStore.js';
import { planWithout } from './planEdit.js';
import { planActionLabel } from './planLabels.js';

interface TurnPlanProps {
  room: ConquestRoomView;
  /** Your seat after the orders planned so far. */
  game: ConquestState;
}

const hasSubmitted = (room: ConquestRoomView) =>
  room.members.find((member) => member.seat === room.you)!.submitted;

function PlannedList({ room, game }: TurnPlanProps) {
  const { t } = useTranslation();
  const setPlan = useOnlineStore((s) => s.setPlan);
  if (!room.plan.length) return <p className="conquest-muted">{t('conquest.online.planEmpty')}</p>;
  return (
    <ol className="online-plan">
      {room.plan.map((action, index) => {
        const label = planActionLabel(t, action, game);
        return (
          <li key={`${index}-${action.type}`}>
            <span className="online-plan-slot tabular-nums">{index + 1}</span>
            <span>{label}</span>
            {!hasSubmitted(room) && (
              <button
                type="button"
                className="conquest-icon-button"
                aria-label={t('conquest.online.remove', { action: label })}
                onClick={() => setPlan(planWithout(room, index))}
              >
                <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
                  <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Your ballot, once filled in: only you and the server know it. */
function VoteLine({ room, game }: TurnPlanProps) {
  const { t } = useTranslation();
  if (!room.vote) return null;
  const pick = electionPoll(game).contenders.find(({ party }) => party === room.vote);
  return (
    <p className="conquest-muted">
      {t('conquest.online.voted', { name: pick?.name ?? t('conquest.vote.blank') })}
    </p>
  );
}

/** Closes your turn; in election rounds the way out goes through the voting booth, as in solo. */
function EndTurn({ room, game }: TurnPlanProps) {
  const { t } = useTranslation();
  const endTurn = useOnlineStore((s) => s.endTurn);
  const voteAndEndTurn = useOnlineStore((s) => s.voteAndEndTurn);
  const [voting, setVoting] = useState(false);
  const votes = mustVote(game) && !room.vote;
  return (
    <>
      <button
        type="button"
        className="conquest-button conquest-end-turn"
        data-tone="primary"
        onClick={votes ? () => setVoting(true) : endTurn}
      >
        {t(votes ? 'conquest.vote.go' : 'conquest.online.endTurn')}
      </button>
      {votes && <p className="conquest-muted">{t('conquest.online.voteHint')}</p>}
      {voting && (
        <BallotDialog
          game={game}
          onVote={(ballot) => void voteAndEndTurn(ballot)}
          onClose={() => setVoting(false)}
        />
      )}
    </>
  );
}

function Submitted({ room }: Pick<TurnPlanProps, 'room'>) {
  const { t } = useTranslation();
  const waiting = room.members.filter(
    (member) => !member.submitted && isSeatAwaited(findSeat(room.match!, member.seat)!),
  ).length;
  return (
    <p className="online-submitted" role="status">
      {t('conquest.online.submitted', { count: waiting })}
    </p>
  );
}

/** The orders given so far, up to two a turn, and the way to send them. */
export function TurnPlan({ room, game }: TurnPlanProps) {
  const { t } = useTranslation();
  const isPlaying = isSeatActive(findSeat(room.match!, room.you)!) && !room.match!.isOver;
  return (
    <section className="conquest-actionbar" aria-labelledby="online-plan-title">
      <h2 id="online-plan-title" className="conquest-panel-heading">
        {t('conquest.online.plan')}{' '}
        <span className="tabular-nums">
          {room.plan.length}/{MATCH_ACTIONS_PER_ROUND}
        </span>
      </h2>
      <PlannedList room={room} game={game} />
      <VoteLine room={room} game={game} />
      {isPlaying && (hasSubmitted(room) ? <Submitted room={room} /> : <EndTurn room={room} game={game} />)}
    </section>
  );
}
