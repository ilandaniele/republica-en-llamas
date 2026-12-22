import React, { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@republica/game-engine';
import { presidentName } from './gameOverCopy.js';
import { currentLocale } from '../../lib/locale.js';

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
  const date = new Date().toLocaleDateString(currentLocale(), {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        left: '-9999px',
        top: '-9999px',
        width: '600px',
        minHeight: '340px',
        overflow: 'hidden',
        backgroundColor: '#f4f0e8',
        fontFamily: 'var(--font-readable)',
        imageRendering: 'pixelated',
        userSelect: 'none',
      }}
    >
      {/* Masthead */}
      <div
        style={{
          backgroundColor: '#1a1a1a',
          color: '#f4f0e8',
          textAlign: 'center',
          padding: '8px 0 6px',
          letterSpacing: '6px',
          fontSize: '13px',
          fontWeight: 'bold',
        }}
      >
        {t('gazette.name').toUpperCase()}
      </div>

      {/* Subheader */}
      <div
        style={{
          borderTop: '2px solid #8b7355',
          borderBottom: '1px solid #8b7355',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '4px 8px',
          padding: '3px 12px',
          fontSize: '14px',
          color: '#555',
          fontFamily: 'var(--font-readable)',
        }}
      >
        <span>{date.toUpperCase()}</span>
        <span>{t('shareImage.edition')}</span>
        <span>{t('game.turnNumber', { turn: gameState.turn }).toUpperCase()}</span>
      </div>

      {/* Double rule */}
      <div style={{ borderTop: '3px solid #1a1a1a', margin: '0 12px' }} />
      <div style={{ borderTop: '1px solid #1a1a1a', margin: '2px 12px 0' }} />

      {/* Body */}
      <div style={{ display: 'flex', padding: '12px', gap: '16px' }}>
        {/* Left: headline + stats */}
        <div style={{ flex: 1 }}>
          <div
            style={{
              backgroundColor: isWin ? '#e8f5e9' : '#fce4ec',
              border: `2px solid ${isWin ? '#2e7d32' : '#c62828'}`,
              padding: '10px',
              marginBottom: '10px',
            }}
          >
            <p
              style={{
                fontSize: '18px',
                fontWeight: 'bold',
                color: isWin ? '#1b5e20' : '#b71c1c',
                lineHeight: 1.2,
                margin: 0,
              }}
            >
              {t(`shareImage.headline.${reason}`)}
            </p>
          </div>

          <p
            style={{
              fontSize: '18px',
              color: '#444',
              marginBottom: '8px',
              fontFamily: 'var(--font-readable)',
            }}
          >
            {t('shareImage.under')} <strong>{presidentName(presidentId)}</strong>
            {t(isWin ? 'shareImage.completed' : 'shareImage.collapsed', { turn: gameState.turn })}
          </p>

          {/* Stat grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
            {[
              { label: t('effect.popularityDelta'), value: popularity, isBad: popularity < 25 },
              { label: t('effect.inflationDelta'), value: inflation, isBad: inflation > 30 },
              {
                label: t('effect.foreignReservesDelta'),
                value: foreignReserves,
                isBad: foreignReserves < 25,
              },
              {
                label: t('effect.marketConfidenceDelta'),
                value: marketConfidence,
                isBad: marketConfidence < 25,
              },
            ].map(({ label, value, isBad }) => (
              <div
                key={label}
                style={{
                  backgroundColor: '#1a1a1a',
                  color: '#f4f0e8',
                  padding: '3px 6px',
                  fontSize: '16px',
                  fontFamily: 'var(--font-readable)',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>{label.toUpperCase()}</span>
                <span style={{ color: isBad ? '#ff5252' : '#69f0ae' }}>{Math.round(value)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: score box */}
        <div
          style={{
            width: '140px',
            flexShrink: 0,
            border: '2px solid #1a1a1a',
            backgroundColor: '#1a1a1a',
            color: '#f4f0e8',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px 8px',
            gap: '4px',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontSize: '14px',
              letterSpacing: '3px',
              margin: 0,
              fontFamily: 'var(--font-readable)',
              opacity: 0.7,
            }}
          >
            {t('report.finalScore')}
          </p>
          <p
            style={{
              fontSize: '36px',
              fontWeight: 'bold',
              margin: 0,
              color: '#F6B40E',
              lineHeight: 1,
            }}
          >
            {score}
          </p>
          <p
            style={{
              fontSize: '14px',
              fontFamily: 'var(--font-readable)',
              margin: 0,
              opacity: 0.6,
            }}
          >
            {t('shareImage.challengeStart')}
            <br />
            {t('shareImage.challengeEnd')}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          position: 'relative',
          borderTop: '1px solid #8b7355',
          backgroundColor: '#1a1a1a',
          color: '#888',
          textAlign: 'center',
          padding: '4px',
          fontSize: '14px',
          fontFamily: 'var(--font-readable)',
          letterSpacing: '2px',
        }}
      >
        {t('shareImage.playAt', { host: window.location.host })}
      </div>
    </div>
  );
});

ShareImageCard.displayName = 'ShareImageCard';
