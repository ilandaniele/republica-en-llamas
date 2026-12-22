import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@republica/game-engine';
import { formatNumber } from '../../lib/locale.js';
import { useGameStore } from '../../stores/gameStore.js';
import type { PersonalBest } from '../../stores/gameStore.js';
import { GameOverActions } from './GameOverActions.js';

/** Records this run and returns the best one before it, so the screen can tell whether it was beaten. */
function useRecordedBest(countsForRecord: boolean): PersonalBest | null {
  const updatePersonalBest = useGameStore((s) => s.updatePersonalBest);
  const [previousBest] = useState(() => useGameStore.getState().personalBest);
  useEffect(() => {
    if (countsForRecord) updatePersonalBest();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return previousBest;
}

export function ResultPanel({ gameState }: { gameState: GameState }) {
  const { t } = useTranslation();
  const isCounterfactual = useGameStore((s) => s.isCounterfactual);
  const countsForRecord = !gameState.career && !isCounterfactual;
  const previousBest = useRecordedBest(countsForRecord);
  const isRecord = !previousBest || gameState.score > previousBest.score;

  return (
    <section className="result-panel" aria-labelledby="result-title">
      <h2 id="result-title">{t('report.finalScore')}</h2>
      <p className="result-score">{formatNumber(gameState.score)}</p>
      {countsForRecord && isRecord && <p className="result-record">{t('report.newRecord')}</p>}
      {countsForRecord && previousBest && (
        <p className="result-previous">
          {t(isRecord ? 'report.previousRecord' : 'report.yourRecord', {
            turns: previousBest.turns,
            score: formatNumber(previousBest.score),
          })}
        </p>
      )}
      <GameOverActions />
    </section>
  );
}
