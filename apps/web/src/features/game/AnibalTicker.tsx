import React from 'react';
import { useGameStore } from '../../stores/gameStore.js';
import { useTranslation } from 'react-i18next';
import { radioLine } from './radioLine.js';

interface Props {
  /** Override the displayed text instead of pulling from store */
  text?: string;
  /** When true: background flashes between crisis-red and crisis-dark */
  isCrisis?: boolean;
}

export function AnibalTicker({ text, isCrisis = false }: Props) {
  const { t } = useTranslation();
  const gameState = useGameStore((s) => s.gameState);
  const displayText = text ?? (gameState ? t('radio.ticker', { line: radioLine(gameState) }) : '');

  if (!displayText) return null;

  return (
    <div className="radio-ticker" data-crisis={isCrisis}>
      <span className="radio-station">AM 1010</span>
      <div style={{ overflow: 'hidden', flex: 1, height: '100%', display: 'flex', alignItems: 'center' }}>
        <span
          className="ticker-text"
          style={{ animationDuration: `${Math.max(12, displayText.length * 0.18)}s` }}
        >
          {displayText}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          <span aria-hidden="true">{displayText}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
        </span>
      </div>
    </div>
  );
}
