import React from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { Crisis } from '@republica/game-engine';

interface Props {
  crises: Crisis[];
}

export function CrisisAlert({ crises }: Props) {
  const { t } = useTranslation();
  if (crises.length === 0) return null;

  return (
    <AnimatePresence>
      <m.div
        role="alert"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        className="pixel-border-crisis animate-pulse bg-crimson-800 px-4 py-3"
      >
        <div className="mb-2 flex items-center gap-2">
          <m.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-lg text-crimson-300"
          >
            🚨
          </m.span>
          <span
            className="uppercase text-crimson-200"
            style={{ fontFamily: 'var(--font-readable)', fontSize: '14px' }}
          >
            {t('crisis.alert', { count: crises.length })}
          </span>
        </div>
        <div className="space-y-2">
          {crises.map((crisis) => {
            const turnsLeft = Math.max(0, crisis.turnsToResolve - crisis.turnsActive);
            const isUrgent = turnsLeft <= 2;
            return (
              <div
                key={crisis.type}
                className="bg-crimson-900/60 px-3 py-2"
                style={{ border: '1px solid var(--crisis-dark)' }}
              >
                <div className="flex items-center justify-between">
                  <span
                    style={{ fontFamily: 'var(--font-readable)', fontSize: '16px' }}
                    className="text-crimson-200"
                  >
                    {t(`crisis.${crisis.type}.alert`)}
                  </span>
                </div>
                <div
                  className={`mt-1 font-bold ${isUrgent ? 'animate-pulse text-red-300' : 'text-gold-400'}`}
                  style={{ fontFamily: 'var(--font-readable)', fontSize: '14px' }}
                >
                  {t('crisis.deadline', { count: turnsLeft })}
                </div>
              </div>
            );
          })}
        </div>
      </m.div>
    </AnimatePresence>
  );
}
