import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DAILY_LEADERBOARD, useLeaderboard } from '../../hooks/useLeaderboard.js';
import { DIFFICULTIES } from '../../lib/difficulties.js';
import { Board } from './Board.js';
import { FilterButtons } from './FilterButtons.js';

const DIFFICULTY_FILTERS = [
  { id: '', labelKey: 'leaderboard.all' },
  { id: DAILY_LEADERBOARD, labelKey: 'leaderboard.today' },
  ...DIFFICULTIES.map(({ id }) => ({ id, labelKey: `difficulty.${id}.name` })),
];

export function ClassicBoard() {
  const { t } = useTranslation();
  const [difficulty, setDifficulty] = useState('');
  const { data, isLoading, error, refetch } = useLeaderboard(difficulty || undefined);
  return (
    <>
      <FilterButtons
        label={t('difficulty.label')}
        options={DIFFICULTY_FILTERS.map(({ id, labelKey }) => ({ id, label: t(labelKey) }))}
        value={difficulty}
        onChange={setDifficulty}
      />
      <Board
        entries={data}
        isLoading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        renderDetail={(entry) => (
          <>
            <span className="w-16 font-mono text-xs text-smoke-500">
              {t(`difficulty.${entry.difficulty}.name`)}
            </span>
            <span className={`text-lg ${entry.is_win ? 'opacity-100' : 'opacity-20'}`}>👑</span>
          </>
        )}
      />
    </>
  );
}
