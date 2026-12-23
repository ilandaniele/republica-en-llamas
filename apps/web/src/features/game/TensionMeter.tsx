import React from 'react';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@republica/game-engine';

function computeTension(state: GameState): number {
  const { political, economic, activeCrises } = state;
  const tension =
    (100 - political.popularity) * 0.2 +
    (100 - political.socialStability) * 0.25 +
    economic.inflation * 0.3 +
    economic.publicDeficit * 0.15 +
    activeCrises.length * 15;
  return Math.min(100, Math.max(0, tension));
}

export function TensionMeter({ state }: { state: GameState }) {
  const { t } = useTranslation();
  const tension = computeTension(state);
  const color =
    tension > 80
      ? 'bg-crimson-400'
      : tension > 60
        ? 'bg-[#f08a3c]'
        : tension > 40
          ? 'bg-gold-400'
          : 'bg-[#5fae72]';

  return (
    <div className="flex items-center gap-3">
      <span className="text-base text-smoke-100">{t('game.tension')}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-navy-900/70">
        <m.div
          className={`h-full rounded-full ${color}`}
          animate={{ width: `${tension}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <span className="w-8 text-right text-base font-bold tabular-nums text-smoke-100">
        {Math.round(tension)}
      </span>
    </div>
  );
}
