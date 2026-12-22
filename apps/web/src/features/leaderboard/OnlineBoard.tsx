import { useTranslation } from 'react-i18next';
import { useOnlineLeaderboard } from '../../hooks/useOnlineLeaderboard.js';
import { formatNumber } from '../../lib/locale.js';
import { Board } from './Board.js';

/** Wins in online Conquest, where only matches between signed-in players count. */
export function OnlineBoard() {
  const { t } = useTranslation();
  const { data, isLoading, error, refetch } = useOnlineLeaderboard();
  return (
    <>
      <p className="board-rules">{t('leaderboard.online.rules')}</p>
      <Board
        entries={data?.map((entry) => ({ ...entry, id: entry.username, score: entry.wins }))}
        isLoading={isLoading}
        error={error}
        emptyText={t('leaderboard.online.empty')}
        onRetry={() => void refetch()}
        renderSubtitle={({ wins, matches, best_score }) => (
          <div>
            <div>{t('leaderboard.online.wins', { wins, count: matches })}</div>
            <div>{t('leaderboard.online.best', { score: formatNumber(best_score) })}</div>
          </div>
        )}
      />
    </>
  );
}
