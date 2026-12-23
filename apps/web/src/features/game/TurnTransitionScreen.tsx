import React, { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@republica/game-engine';
import type { TransitionData } from '../../stores/gameStore.js';
import { InflationBreakdownPanel } from './InflationBreakdownPanel.js';
import { useGameStore } from '../../stores/gameStore.js';
import { PlazaView } from '../../components/casa-rosada/PlazaView.js';
import { DebateSummary } from './debate/DebateSummary.js';
import { Modal } from '../../components/Modal.js';
import { shockLabel } from '../../lib/shockLabel.js';
import { Icon } from '../../components/Icon.js';
import './turnRecap.css';

function StatDeltas({ deltas }: { deltas: TransitionData['statDeltas'] }) {
  const { t } = useTranslation();
  return (
    <ul className="turn-recap-deltas">
      {deltas.map((d) => {
        const isGood = d.inverse ? d.delta < 0 : d.delta > 0;
        const amount = Math.round(Math.abs(d.delta));
        return (
          <li key={d.labelKey}>
            <Icon name={d.icon} />
            <span>{t(d.labelKey)}</span>
            <strong className={isGood ? 'text-green-400' : 'text-crimson-400'}>
              {d.delta > 0 ? `+${amount}` : `-${amount}`}
            </strong>
          </li>
        );
      })}
    </ul>
  );
}

interface Props {
  data: TransitionData;
  onDismiss: () => void;
}

function isPresidentialInauguration(state: GameState | null): boolean {
  return Boolean(
    state?.career && state.career.office === 'president' && state.turn === 1 && state.history.length === 0,
  );
}

export function TurnTransitionScreen({ data, onDismiss }: Props) {
  const { t } = useTranslation();
  const [clicked, setClicked] = useState(false);
  const titleId = useId();
  const continueRef = useRef<HTMLButtonElement>(null);
  const gameState = useGameStore((s) => s.gameState);
  const breakdown = gameState?.lastInflationBreakdown;
  const startsPresidency = isPresidentialInauguration(gameState);

  const handleContinue = () => {
    if (clicked) return;
    setClicked(true);
    onDismiss();
  };

  return (
    <Modal
      aria-labelledby={titleId}
      initialFocusRef={continueRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="turn-recap"
    >
      {gameState && <PlazaView state={gameState} />}
      <div className="turn-recap-body">
        <h2 id={titleId}>
          {startsPresidency ? t('career.presidentStart') : t('transition.turn', { turn: data.toTurn })}
        </h2>
        {startsPresidency && <p className="turn-recap-hook">{t('career.presidentIntro')}</p>}

        {gameState?.debate?.rounds.at(-1) && gameState.history.at(-1)?.cardId.startsWith('pol_debate_') && (
          <DebateSummary debate={gameState.debate} />
        )}

        <div className="turn-recap-paper">
          <p>{t('gazette.name')}</p>
          <h3>{t(data.headlineKey, { shock: data.shockName && shockLabel(data.shockName) })}</h3>
        </div>

        {data.statDeltas.length > 0 && <StatDeltas deltas={data.statDeltas} />}
        {breakdown && Math.abs(breakdown.delta) > 0.5 && <InflationBreakdownPanel breakdown={breakdown} />}

        <p className="turn-recap-hook">{t(data.hookKey)}</p>
        <button ref={continueRef} onClick={handleContinue} className="play-button turn-recap-continue">
          {t('transition.continue')}
        </button>
      </div>
    </Modal>
  );
}
