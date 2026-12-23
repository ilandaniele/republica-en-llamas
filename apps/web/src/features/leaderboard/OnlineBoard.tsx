import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth.js';
import { useOnlineLeaderboard } from '../../hooks/useOnlineLeaderboard.js';
import { useProfileUsername } from '../../hooks/useProfileUsername.js';
import { formatNumber } from '../../lib/locale.js';
import { Board } from './Board.js';

/** Wins in online Conquest, where only matches between signed-in players count. */
export function OnlineBoard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  /** The board publishes no ids, and public names are unique. */
  const { data: ownName } = useProfileUsername(user?.id);
  const { data, isLoading, error, refetch } = useOnlineLeaderboard();
  return (
    <>
      <p className="board-rules">{t('leaderboard.online.rules')}</p>
      <Board
        entries={data?.map((entry) => ({
          ...entry,
          id: entry.username,
          user_id: entry.username === ownName ? user?.id : undefined,
          score: entry.wins,
        }))}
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
