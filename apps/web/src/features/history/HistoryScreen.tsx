import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { m, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth.js';
import { useRunHistory } from './useRunHistory.js';
import { useAchievements } from './useAchievements.js';
import { ScenarioAchievements } from './ScenarioAchievements.js';
import { CARD_REGISTRY } from '@republica/game-engine';
import { currentLocale, formatNumber } from '../../lib/locale.js';

export default function HistoryScreen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: runs, isLoading } = useRunHistory(user?.id);
  const { data: achievements } = useAchievements(user?.id);
  const [expandedRunId, setExpandedRunId] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="mb-4 font-mono text-smoke-400">{t('history.signIn')}</p>
          <button onClick={() => navigate('/')} className="font-mono text-gold-400 hover:underline">
            ← {t('common.backHome')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-3xl p-6">
      <m.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold text-gold-400">{t('history.title')}</h1>
            <p className="mt-1 font-mono text-sm text-smoke-500">{t('history.subtitle')}</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="font-mono text-sm text-smoke-400 hover:text-smoke-200"
          >
            ← {t('common.back')}
          </button>
        </div>

        {achievements && <ScenarioAchievements achievements={achievements} />}

        {isLoading && (
          <div className="animate-pulse py-12 text-center font-mono text-smoke-400">
            {t('history.loading')}
          </div>
        )}

        {runs && runs.length === 0 && (
          <div className="py-12 text-center font-mono text-smoke-500">{t('history.empty')}</div>
        )}

        <div className="space-y-3">
          {(runs ?? []).map((run) => {
            const isExpanded = expandedRunId === run.id;
            const isWin = run.is_win as boolean;
            return (
              <div
                key={run.id as string}
                className="overflow-hidden rounded-lg border border-navy-600 bg-navy-800"
              >
                <button
                  onClick={() => setExpandedRunId(isExpanded ? null : (run.id as string))}
                  className="flex w-full items-center justify-between p-4 transition-colors hover:bg-navy-700"
                >
                  <div className="flex items-center gap-4">
                    <span className={`text-xl ${isWin ? '' : 'grayscale'}`}>{isWin ? '👑' : '💀'}</span>
                    <div className="text-left">
                      <p className="font-serif font-bold text-smoke-100">
                        {t('history.run', {
                          difficulty: t(`difficulty.${run.difficulty}.label`),
                          turn: run.turns_survived as number,
                        })}
                      </p>
                      <p className="font-mono text-xs text-smoke-500">
                        {new Date(run.created_at as string).toLocaleDateString(currentLocale())}
                        {' · '}
                        {run.game_over_reason
                          ? t(`gameover.${run.game_over_reason}.label`)
                          : t('history.inProgress')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-lg font-bold text-gold-400">
                      {formatNumber(run.score as number)}
                    </span>
                    <span className="text-sm text-smoke-500">{isExpanded ? '▲' : '▼'}</span>
                  </div>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <m.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-navy-700"
                    >
                      <div className="space-y-2 p-4">
                        <p className="mb-3 font-mono text-xs uppercase tracking-wider text-smoke-400">
                          {t('history.keyDecisions')}
                        </p>
                        {((run.run_events as unknown[]) ?? []).slice(0, 10).map((ev) => {
                          const event = ev as { turn_number: number; card_id: string; choice_index: number };
                          const card = CARD_REGISTRY.get(event.card_id);
                          if (!card) return null;
                          return (
                            <div key={`${event.turn_number}`} className="flex gap-3 text-sm">
                              <span className="w-12 font-mono text-smoke-600">T{event.turn_number}</span>
                              <span className="truncate text-smoke-400">
                                {t('history.choice', {
                                  event: t(card.titleKey),
                                  option: String.fromCharCode(65 + event.choice_index),
                                })}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </m.div>
    </div>
  );
}
