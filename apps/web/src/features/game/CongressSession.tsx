import { useState, useMemo, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { chamberBlocs, resolveCongressSession } from '@republica/game-engine';
import type {
  ChamberId,
  EventCard,
  GameState,
  CongressDecisions,
  LawResponse,
  SwingChoice,
} from '@republica/game-engine';
import { SWING_POOL } from '../../components/congress/legislators.js';
import type { Phase, NEG_ACTIONS } from './congress/congressData.js';
import { computeSeats, seatStatuses } from './congress/computeSeats.js';
import { useCongressVote } from './congress/useCongressVote.js';
import { NegotiationPanel } from './congress/NegotiationPanel.js';
import { VotingPanel } from './congress/VotingPanel.js';
import { SwingPanel } from './congress/SwingPanel.js';
import { ResultPanel } from './congress/ResultPanel.js';
import { Icon } from '../../components/Icon.js';

interface Props {
  card: EventCard;
  gameState: GameState;
  presidentId: string;
  onComplete: (decisions: CongressDecisions) => void;
}

export function CongressSession({ card, gameState, onComplete }: Props) {
  const { t } = useTranslation();
  const congress = gameState.congress;

  const [phase, setPhase] = useState<Phase>('negotiation');
  const [decisions, setDecisions] = useState<CongressDecisions>({ actions: [], swingChoices: [] });
  const [responded, setResponded] = useState(false);
  const phaseRef = useRef<Phase>('negotiation');
  const decisionsRef = useRef(decisions);
  const completedRef = useRef(false);
  const changePhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);
  const changeDecisions = useCallback((next: CongressDecisions) => {
    decisionsRef.current = next;
    setDecisions(next);
  }, []);
  const resolve = useCallback(
    (next: CongressDecisions) => resolveCongressSession(gameState, card, next),
    [gameState, card],
  );

  const outcome = useMemo(() => resolve(decisions), [resolve, decisions]);
  const [viewChamber, setViewChamber] = useState<ChamberId>(card.law?.origin ?? 'diputados');
  const swingSens = useMemo(
    () => outcome.swingCandidates.flatMap((id) => SWING_POOL.filter((sen) => sen.id === id)),
    [outcome.swingCandidates],
  );
  const swingIdx = decisions.swingChoices.length;

  const seats = useMemo(
    () => computeSeats(chamberBlocs(congress, viewChamber), viewChamber),
    [congress, viewChamber],
  );
  const { seatVotes, startVoting, finishVoting } = useCongressVote();
  const viewTally = outcome.chambers.find((c) => c.chamber === viewChamber);

  const handleAction = useCallback(
    (action: (typeof NEG_ACTIONS)[number]) => {
      const current = decisionsRef.current;
      if (
        phaseRef.current !== 'negotiation' ||
        current.actions.includes(action.id) ||
        resolve(current).actionPointsLeft <= 0
      )
        return;
      changeDecisions({ ...current, actions: [...current.actions, action.id] });
      if (action.isDecree) changePhase('result');
    },
    [resolve, changeDecisions, changePhase],
  );

  const handleWithdraw = useCallback(() => {
    if (phaseRef.current !== 'negotiation') return;
    changeDecisions({ ...decisionsRef.current, withdraw: true });
    changePhase('result');
  }, [changeDecisions, changePhase]);

  const handleVote = useCallback(() => {
    if (phaseRef.current !== 'negotiation') return;
    const projected = resolve(decisionsRef.current);
    const chamber = projected.swingChamber ?? projected.chambers.at(-1)!.chamber;
    const chamberSeats = computeSeats(chamberBlocs(congress, chamber), chamber);
    const statuses = seatStatuses(
      chamberSeats,
      projected.chambers.find((c) => c.chamber === chamber),
    );
    const hasSwing = projected.swingCandidates.length > 0;
    setViewChamber(chamber);
    changePhase('voting');
    startVoting(chamberSeats, statuses, () => changePhase(hasSwing ? 'swing' : 'result'));
  }, [resolve, congress, changePhase, startVoting]);

  const handleSwingChoice = useCallback(
    (choice: SwingChoice) => {
      const current = decisionsRef.current;
      if (
        phaseRef.current !== 'swing' ||
        current.swingChoices.length !== swingIdx ||
        swingIdx >= swingSens.length
      )
        return;
      changeDecisions({ ...current, swingChoices: [...current.swingChoices, choice] });
      if (swingIdx + 1 >= swingSens.length) changePhase('result');
    },
    [swingSens, swingIdx, changeDecisions, changePhase],
  );

  const handleRespond = useCallback(
    (response: LawResponse | null) => {
      if (phaseRef.current !== 'result' || responded) return;
      if (response) changeDecisions({ ...decisionsRef.current, response });
      setResponded(true);
    },
    [responded, changeDecisions],
  );

  const currentSwing = swingSens[swingIdx];
  const swingTally = outcome.chambers.find((c) => c.chamber === outcome.swingChamber);
  const awaitingResponse = outcome.responses.length > 0 && !responded;

  return (
    <div className="congress-session event-card">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-celeste-light">
        <Icon name="building" className="text-base" />
        <span>{t('congress.header')}</span>
      </div>

      <div key={phase === 'swing' ? `swing-${swingIdx}` : phase}>
        {phase === 'negotiation' && (
          <NegotiationPanel
            card={card}
            congress={congress}
            outcome={outcome}
            actionsUsed={decisions.actions}
            onAction={handleAction}
            onVote={handleVote}
            onWithdraw={handleWithdraw}
          />
        )}
        {phase === 'voting' && viewTally && (
          <VotingPanel
            title={t(card.titleKey)}
            chamber={viewChamber}
            seats={seats}
            seatVotes={seatVotes}
            required={viewTally.required}
            onFinish={finishVoting}
          />
        )}
        {phase === 'swing' && currentSwing && swingTally && (
          <SwingPanel
            sen={currentSwing}
            swingIdx={swingIdx}
            swingCount={swingSens.length}
            tally={swingTally}
            seats={seats}
            seatVotes={seatVotes}
            onChoice={handleSwingChoice}
          />
        )}
        {phase === 'result' && (
          <ResultPanel
            card={card}
            congress={congress}
            outcome={outcome}
            popularity={gameState.political.popularity}
            awaitingResponse={awaitingResponse}
            onRespond={handleRespond}
            onContinue={() => {
              if (phaseRef.current !== 'result' || completedRef.current || awaitingResponse) return;
              completedRef.current = true;
              onComplete(decisionsRef.current);
            }}
          />
        )}
      </div>
    </div>
  );
}
