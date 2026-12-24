import { useTranslation } from 'react-i18next';
import type { ConquestStart } from '@republica/game-engine';
import { useConquestLeaderboard } from '../../hooks/useConquestLeaderboard.js';
import { Board } from './Board.js';
import { ConquestDetail } from './ConquestDetail.js';
import { FilterButtons } from './FilterButtons.js';

interface ConquestBoardProps {
  start: ConquestStart;
  onStart: (start: ConquestStart) => void;
}

/** Games of forty turns, from before the endless mode. Each start scores at its own pace. */
export function ConquestBoard({ start, onStart }: ConquestBoardProps) {
  const { t } = useTranslation();
  const { data, isLoading, error, refetch } = useConquestLeaderboard(start);
  return (
    <>
      <FilterButtons
        label={t('leaderboard.conquest.start')}
        options={[
          { id: 'civilian', label: t('leaderboard.conquest.civilian') },
          { id: 'president', label: t('leaderboard.conquest.president') },
        ]}
        value={start}
        onChange={onStart}
      />
      <Board
        entries={data}
        isLoading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        renderSubtitle={(entry) => <ConquestDetail entry={entry} />}
      />
    </>
  );
}
