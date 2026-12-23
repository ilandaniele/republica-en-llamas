import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@republica/game-engine';
import { presidentName } from './gameOverCopy.js';
import { currentLocale } from '../../lib/locale.js';
import { getOutcomeMood } from '../../components/casa-rosada/getOutcomeMood.js';
import { plazaImage } from '../../components/casa-rosada/getPlazaPicture.js';
import './shareImage.css';

interface Props {
  gameState: GameState;
  presidentId: string;
  score: number;
}

export const ShareImageCard = forwardRef<HTMLDivElement, Props>(({ gameState, presidentId, score }, ref) => {
  const { t } = useTranslation();
  const reason = gameState.gameOverReason ?? 'term_complete';
  const isWin = reason === 'term_complete';
  const { popularity } = gameState.political;
  const { inflation, foreignReserves, marketConfidence } = gameState.economic;
  const stats = [
    { label: t('effect.popularityDelta'), value: popularity, isBad: popularity < 25 },
    { label: t('effect.inflationDelta'), value: inflation, isBad: inflation > 30 },
    { label: t('effect.foreignReservesDelta'), value: foreignReserves, isBad: foreignReserves < 25 },
    { label: t('effect.marketConfidenceDelta'), value: marketConfidence, isBad: marketConfidence < 25 },
  ];

  return (
    <div ref={ref} className="share-image">
      <img src={plazaImage(getOutcomeMood(reason))} alt="" width={600} height={338} />
      <div className="share-image-body">
        <p className="share-image-headline">{t(`shareImage.headline.${reason}`)}</p>
        <p className="share-image-mandate">
          {t('shareImage.under')} <strong>{presidentName(presidentId)}</strong>
          {t(isWin ? 'shareImage.completed' : 'shareImage.collapsed', { turn: gameState.turn })}
        </p>
        <div className="share-image-result">
          <div>
            <p>{t('report.finalScore')}</p>
            <p className="share-image-score">{score.toLocaleString(currentLocale())}</p>
          </div>
          <ul>
            {stats.map(({ label, value, isBad }) => (
              <li key={label}>
                <span>{label}</span>
                <strong style={{ color: isBad ? '#ff8a7c' : '#7fd6a0' }}>{Math.round(value)}</strong>
              </li>
            ))}
          </ul>
        </div>
        <p className="share-image-footer">
          <strong>República en Llamas</strong>
          <span>
            {t('shareImage.challenge')} {t('shareImage.playAt', { host: window.location.host })}
          </span>
        </p>
      </div>
    </div>
  );
});

ShareImageCard.displayName = 'ShareImageCard';
