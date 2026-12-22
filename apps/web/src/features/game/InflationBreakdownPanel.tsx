import React from 'react';
import { useTranslation } from 'react-i18next';
import type { InflationBreakdown } from '@republica/game-engine';

interface Props {
  breakdown: InflationBreakdown;
}

export function InflationBreakdownPanel({ breakdown }: Props) {
  const { t } = useTranslation();
  const isDeflation = breakdown.newInflation < 0;

  const factors = [
    { id: 'directEffect', value: breakdown.directEffect ?? 0, emoji: '🗳️' },
    { id: 'deficitPressure', value: breakdown.deficitPressure, emoji: '📊' },
    { id: 'marketDistrust', value: breakdown.marketDistrust, emoji: '📉' },
    { id: 'currencyWeakness', value: breakdown.currencyWeakness, emoji: '💵' },
    { id: 'shockEffect', value: breakdown.shockEffect, emoji: '⚡' },
    { id: 'accelerationEffect', value: breakdown.accelerationEffect, emoji: '🔥' },
    { id: 'naturalDecay', value: breakdown.naturalDecay, emoji: '📈' },
    { id: 'scenarioEffect', value: breakdown.scenarioEffect ?? 0, emoji: '🌐' },
    { id: 'limitEffect', value: breakdown.limitEffect ?? 0, emoji: '↔️' },
  ].filter((f) => Math.abs(f.value) >= 0.1);

  return (
    <div className="rounded-lg border border-navy-600 bg-navy-900 p-3 text-sm">
      {isDeflation && (
        <p className="mb-2 animate-pulse text-sm font-bold uppercase text-crimson-300">
          {t('inflation.deflationWarning')}
        </p>
      )}
      <p className="mb-3 text-sm font-semibold text-smoke-300">{t('inflation.title')}</p>
      <p className="mb-3 text-smoke-400">
        {t('inflation.intro', { points: (breakdown.directEffect ?? 0).toFixed(1) })}
      </p>

      <div className="mb-3 space-y-2">
        {factors.map((f) => (
          <div key={f.id} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 text-smoke-400">
              <span>{f.emoji}</span>
              <span>{t(`inflation.${f.id}`)}</span>
            </span>
            <span className={`shrink-0 font-bold ${f.value > 0 ? 'text-crimson-400' : 'text-emerald-400'}`}>
              {f.value > 0 ? '+' : ''}
              {f.value.toFixed(1)} pp
            </span>
          </div>
        ))}
      </div>

      <div className="flex justify-between border-t border-navy-600 pt-2">
        <span className="font-bold text-smoke-300">{t('inflation.total')}</span>
        <span
          className={`text-sm font-bold ${breakdown.delta > 2 ? 'text-crimson-400' : breakdown.delta > 0 ? 'text-gold-400' : 'text-emerald-400'}`}
        >
          {breakdown.newInflation.toFixed(1)}%
          <span className="ml-1 text-xs opacity-70">
            ({breakdown.delta > 0 ? '+' : ''}
            {breakdown.delta.toFixed(1)} pp)
          </span>
        </span>
      </div>
    </div>
  );
}
