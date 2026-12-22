import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { m } from 'framer-motion';
import { DAILY_LEADERBOARD, useLeaderboard } from '../../hooks/useLeaderboard.js';
import { useAuth } from '../../hooks/useAuth.js';
import { DIFFICULTIES } from '../../lib/difficulties.js';

const DIFFICULTY_FILTERS = [
  { id: '', labelKey: 'leaderboard.all' },
  { id: DAILY_LEADERBOARD, labelKey: 'leaderboard.today' },
  ...DIFFICULTIES.map(({ id }) => ({ id, labelKey: `difficulty.${id}.name` })),
];

export default function LeaderboardScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const { data: entries, isLoading, error } = useLeaderboard(difficultyFilter || undefined);

  return (
    <div className="ui-screen mx-auto min-h-screen max-w-3xl p-6">
      <m.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-gold-400">{t('leaderboard.title')}</h1>
            <p className="mt-1 font-mono text-sm text-smoke-500">{t('leaderboard.subtitle')}</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="font-mono text-sm text-smoke-400 hover:text-smoke-200"
          >
            ← {t('common.back')}
          </button>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-2">
          {DIFFICULTY_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setDifficultyFilter(f.id)}
              aria-pressed={difficultyFilter === f.id}
              className={`rounded-lg px-4 py-2 font-mono text-sm transition-colors ${
                difficultyFilter === f.id
                  ? 'bg-gold-500 font-bold text-navy-900'
                  : 'border border-navy-600 bg-navy-800 text-smoke-400 hover:border-gold-600'
              }`}
            >
              {t(f.labelKey)}
            </button>
          ))}
        </div>

        {/* Table */}
        {isLoading && (
          <div className="animate-pulse py-12 text-center font-mono text-smoke-400">
            {t('leaderboard.loading')}
          </div>
        )}

        {error && (
          <div className="py-12 text-center font-mono text-sm text-crimson-400">
            {t('leaderboard.failed')}
          </div>
        )}

        {entries && entries.length === 0 && (
          <div className="py-12 text-center font-mono text-smoke-500">{t('leaderboard.empty')}</div>
        )}

        {entries && entries.length > 0 && (
          <div className="space-y-2">
            {entries.map((entry, index) => {
              const isCurrentUser = user?.id === entry.user_id;
              return (
                <m.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className={`flex items-center gap-4 rounded-lg border p-4 transition-colors ${
                    isCurrentUser ? 'border-gold-500 bg-navy-700' : 'border-navy-700 bg-navy-800'
                  }`}
                >
                  {/* Rank */}
                  <div
                    className={`w-8 text-center font-mono text-lg font-bold ${
                      index === 0
                        ? 'text-gold-400'
                        : index === 1
                          ? 'text-smoke-400'
                          : index === 2
                            ? 'text-yellow-700'
                            : 'text-smoke-600'
                    }`}
                  >
                    {index + 1}
                  </div>

                  {/* Name */}
                  <div className="flex-1">
                    <span
                      className={`font-serif font-bold ${isCurrentUser ? 'text-gold-300' : 'text-smoke-100'}`}
                    >
                      {entry.username}
                    </span>
                    {isCurrentUser && (
                      <span className="ml-2 rounded bg-gold-600 px-2 py-0.5 font-mono text-xs text-navy-900">
                        {t('leaderboard.you')}
                      </span>
                    )}
                  </div>

                  {/* Difficulty */}
                  <span className="w-16 font-mono text-xs text-smoke-500">
                    {t(`difficulty.${entry.difficulty}.name`)}
                  </span>

                  {/* Win indicator */}
                  <span className={`text-lg ${entry.is_win ? 'opacity-100' : 'opacity-20'}`}>👑</span>

                  {/* Score */}
                  <div className="w-24 text-right font-mono font-bold text-gold-400">
                    {entry.score.toLocaleString()}
                  </div>
                </m.div>
              );
            })}
          </div>
        )}
      </m.div>
    </div>
  );
}
