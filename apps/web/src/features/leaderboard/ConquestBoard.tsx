import { useTranslation } from 'react-i18next';
import { HISTORICAL_SCENARIOS } from '@republica/game-engine';
import type { ConquestStart } from '@republica/game-engine';
import { useConquestLeaderboard } from '../../hooks/useConquestLeaderboard.js';
import type { ConquestLeaderboardEntry } from '../../hooks/useConquestLeaderboard.js';
import { Board } from './Board.js';
import { FilterButtons } from './FilterButtons.js';

function ConquestDetail({ entry }: { entry: ConquestLeaderboardEntry }) {
  const { t } = useTranslation();
  const origin = [
    entry.scenario_id && t(HISTORICAL_SCENARIOS[entry.scenario_id].labelKey),
    entry.war_mode && t('leaderboard.conquest.war'),
  ].filter(Boolean);
  return (
    <div className="mt-1 font-mono text-xs text-smoke-400">
      <div>
        {t('leaderboard.conquest.detail', {
          office: t(`conquest.office.${entry.best_office}`),
          turns: entry.turns,
        })}
      </div>
      {origin.length > 0 && <div>{origin.join(' · ')}</div>}
    </div>
  );
}

interface ConquestBoardProps {
  start: ConquestStart;
  onStart: (start: ConquestStart) => void;
}

/** Starting as president scores from the first turn, so each start has its own table. */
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
