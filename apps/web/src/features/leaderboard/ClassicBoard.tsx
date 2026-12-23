import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DAILY_LEADERBOARD, useLeaderboard } from '../../hooks/useLeaderboard.js';
import { DIFFICULTIES } from '../../lib/difficulties.js';
import { Board } from './Board.js';
import { FilterButtons } from './FilterButtons.js';
import { Icon } from '../../components/Icon.js';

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
          <span className="board-detail">
            {t(`difficulty.${entry.difficulty}.name`)}
            {entry.is_win && (
              <>
                {' '}
                <Icon name="crown" />
                <span className="sr-only">{t('icon.won')}</span>
              </>
            )}
          </span>
        )}
      />
    </>
  );
}
