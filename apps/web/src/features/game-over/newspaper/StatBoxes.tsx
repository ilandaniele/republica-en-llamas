import { useTranslation } from 'react-i18next';
import type { GameState } from '@republica/game-engine';
import { formatNumber } from '../../../lib/locale.js';

export function StatBoxes({ gameState, isWin }: { gameState: GameState; isWin: boolean }) {
  const { t } = useTranslation();
  return (
    <>
      <div className="grid grid-cols-3 gap-3 px-6 py-4">
        <div className="pixel-border p-2 text-center" style={{ background: '#e8e4d0' }}>
          <div
            style={{
              fontFamily: 'var(--font-readable)',
              fontSize: '14px',
              color: '#666',
              marginBottom: '4px',
            }}
          >
            {t('newspaper.stat.turns')}
          </div>
          <div style={{ fontFamily: 'var(--font-readable)', fontSize: '14px', color: '#222' }}>
            {gameState.turn}
          </div>
        </div>
        <div className="pixel-border p-2 text-center" style={{ background: '#e8e4d0' }}>
          <div
            style={{
              fontFamily: 'var(--font-readable)',
              fontSize: '14px',
              color: '#666',
              marginBottom: '4px',
            }}
          >
            {t('newspaper.stat.score')}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-readable)',
              fontSize: '14px',
              color: isWin ? '#2a6e00' : '#8b0000',
            }}
          >
            {formatNumber(gameState.score)}
          </div>
        </div>
        <div className="pixel-border p-2 text-center" style={{ background: '#e8e4d0' }}>
          <div
            style={{
              fontFamily: 'var(--font-readable)',
              fontSize: '14px',
              color: '#666',
              marginBottom: '4px',
            }}
          >
            {t('newspaper.stat.inflation')}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-readable)',
              fontSize: '14px',
              color: gameState.economic.inflation > 30 ? '#8b0000' : '#2a6e00',
            }}
          >
            {gameState.economic.inflation.toFixed(0)}%
          </div>
        </div>
      </div>
    </>
  );
}
