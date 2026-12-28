import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  canPlayPresident,
  drawNextCard,
  calculateScore,
  DEBATE_START_TURN,
  endTurn,
  initGame,
  PRESIDENT_IDS,
  PRESIDENT_LABELS,
  PRESIDENTIAL_ELECTION_TURN,
  resolveTurn,
  type GameState,
} from '@republica/game-engine';
import { SceneBackdrop } from '../../../components/scene/SceneBackdrop.js';
import { useEntitlements } from '../../../hooks/useEntitlements.js';
import { DebateCard } from './DebateCard.js';
import { DebateSummary } from './DebateSummary.js';
import { ElectionCard } from './ElectionCard.js';

const FIRST_SEED = 42;

function practiceState(id: string, turn: number, seed = FIRST_SEED): GameState {
  const state = initGame('normal', seed, 'es', undefined, id);
  const practice = {
    ...state,
    turn,
    political: { ...state.political, popularity: 50, mediaCredibility: 60, socialStability: 70 },
    economic: {
      ...state.economic,
      inflation: 20,
      publicDeficit: 30,
      marketConfidence: 60,
      foreignReserves: 70,
      currencyStrength: 70,
    },
  };
  return { ...practice, score: calculateScore(practice) };
}

interface PracticeProps {
  startTurn: number;
  candidate: string;
  onCandidate: (id: string) => void;
  onTallyOnly: () => void;
}

function Practice({ startTurn, candidate, onCandidate, onTallyOnly }: PracticeProps) {
  const { t } = useTranslation();
  const { entitlements } = useEntitlements();
  const [state, setState] = useState(() => practiceState(candidate, startTurn));
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const committed = useRef(false);
  const card = drawNextCard(state);
  function reset(id: string) {
    onCandidate(id);
    setState(practiceState(id, startTurn, state.seed + 1));
    setSelected(null);
    setShowResult(false);
    committed.current = false;
  }
  function confirm() {
    if (selected === null || committed.current) return;
    committed.current = true;
    setState(
      endTurn(resolveTurn(state, card, { kind: 'choice', cardId: card.id, choiceIndex: selected }).state),
    );
    setSelected(null);
    setShowResult(true);
  }
  return (
    <div className="mx-auto max-w-4xl p-4">
      <SceneBackdrop scene="estudio" quiet />
      <Link to="/" className="inline-flex min-h-[44px] items-center text-smoke-200">
        {t('debate.practice.back')}
      </Link>
      <h1 className="my-4 text-[clamp(36px,6vw,56px)] leading-none">{t('debate.practice.title')}</h1>
      <p className="mb-4 text-lg">{t('debate.practice.intro')}</p>
      <label className="mb-4 block text-lg">
        {t('debate.practice.candidate')}
        <select
          className="ml-3 min-h-[44px] rounded-lg border border-celeste-dark bg-navy-800 p-2"
          value={candidate}
          onChange={(event) => reset(event.target.value)}
        >
          {PRESIDENT_IDS.filter((id) => canPlayPresident(id, entitlements)).map((id) => (
            <option key={id} value={id}>
              {PRESIDENT_LABELS[id]}
            </option>
          ))}
        </select>
      </label>
      <p className="mb-4 text-xl">
        {t('debate.practice.status', {
          popularity: state.political.popularity.toFixed(1),
          score: state.score,
        })}
      </p>
      {state.turn < PRESIDENTIAL_ELECTION_TURN && (
        <button type="button" className="election-skip" onClick={onTallyOnly}>
          {t('debate.practice.tallyOnly')}
        </button>
      )}
      {showResult ? (
        <>
          {state.debate && <DebateSummary debate={state.debate} />}
          {state.isGameOver || state.lameDuckMode ? (
            <p className="mb-4 text-2xl">
              {t(state.lameDuckMode ? 'debate.practice.lost' : 'debate.practice.won')}
            </p>
          ) : (
            <button
              type="button"
              className="debate-confirm"
              onClick={() => {
                setShowResult(false);
                committed.current = false;
              }}
            >
              {t(
                state.turn === PRESIDENTIAL_ELECTION_TURN
                  ? 'debate.practice.toElection'
                  : 'debate.practice.next',
              )}
            </button>
          )}
          <button
            type="button"
            className="mt-4 min-h-11 rounded-lg border border-celeste p-3"
            onClick={() => reset(candidate)}
          >
            {t('debate.practice.restart')}
          </button>
        </>
      ) : card.id === 'pol_election_result' ? (
        <ElectionCard
          state={state}
          card={card}
          selectedIndex={selected}
          onSelect={(_, index) => setSelected(index)}
          onConfirm={confirm}
        />
      ) : (
        <DebateCard
          state={state}
          card={card}
          selectedIndex={selected}
          onSelect={(_, index) => setSelected(index)}
          onConfirm={confirm}
        />
      )}
    </div>
  );
}

/** The address says which part is practised, so going back returns to the other one. */
export default function DebatePracticeScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [candidate, setCandidate] = useState('milei');
  const startTurn =
    searchParams.get('view') === 'elecciones' ? PRESIDENTIAL_ELECTION_TURN : DEBATE_START_TURN;
  return (
    <Practice
      key={startTurn}
      startTurn={startTurn}
      candidate={candidate}
      onCandidate={setCandidate}
      onTallyOnly={() => setSearchParams({ view: 'elecciones' })}
    />
  );
}
