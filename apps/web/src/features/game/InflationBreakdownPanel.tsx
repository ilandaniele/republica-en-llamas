import React from 'react';
import { useTranslation } from 'react-i18next';
import type { InflationBreakdown } from '@republica/game-engine';
import { Icon, type IconName } from '../../components/Icon.js';

interface Props {
  breakdown: InflationBreakdown;
}

export function InflationBreakdownPanel({ breakdown }: Props) {
  const { t } = useTranslation();
  const isDeflation = breakdown.newInflation < 0;

  const factors: { id: string; value: number; icon: IconName }[] = [
    { id: 'directEffect', value: breakdown.directEffect ?? 0, icon: 'ballot' },
    { id: 'deficitPressure', value: breakdown.deficitPressure, icon: 'chartBar' },
    { id: 'marketDistrust', value: breakdown.marketDistrust, icon: 'trendDown' },
    { id: 'currencyWeakness', value: breakdown.currencyWeakness, icon: 'banknote' },
    { id: 'shockEffect', value: breakdown.shockEffect, icon: 'bolt' },
    { id: 'accelerationEffect', value: breakdown.accelerationEffect, icon: 'flame' },
    { id: 'naturalDecay', value: breakdown.naturalDecay, icon: 'trendUp' },
    { id: 'scenarioEffect', value: breakdown.scenarioEffect ?? 0, icon: 'globe' },
    { id: 'limitEffect', value: breakdown.limitEffect ?? 0, icon: 'arrowsHorizontal' },
  ];
  const visibleFactors = factors.filter((f) => Math.abs(f.value) >= 0.1);

  return (
    <div className="rounded-lg border border-navy-600 bg-navy-900 p-3 text-sm">
      {isDeflation && (
        <p className="mb-2 animate-pulse text-sm font-bold text-crimson-300">
          {t('inflation.deflationWarning')}
        </p>
      )}
      <p className="mb-3 text-sm font-semibold text-smoke-300">{t('inflation.title')}</p>
      <p className="mb-3 text-smoke-400">
        {t('inflation.intro', { points: (breakdown.directEffect ?? 0).toFixed(1) })}
      </p>

      <div className="mb-3 space-y-2">
        {visibleFactors.map((f) => (
          <div key={f.id} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 text-smoke-400">
              <Icon name={f.icon} />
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
