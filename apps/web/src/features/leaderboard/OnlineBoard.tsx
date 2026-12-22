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
      <p className="mb-6 text-sm leading-relaxed text-smoke-400">{t('leaderboard.online.rules')}</p>
      <Board
        entries={data?.map((entry) => ({ ...entry, id: entry.username, score: entry.wins }))}
        isLoading={isLoading}
        error={error}
        emptyText={t('leaderboard.online.empty')}
        onRetry={() => void refetch()}
        renderSubtitle={({ matches, best_score }) => (
          <div className="mt-1 font-mono text-xs text-smoke-400">
            {t('leaderboard.online.detail', { count: matches, best: formatNumber(best_score) })}
          </div>
        )}
        renderDetail={({ wins }) => (
          <span className="font-mono text-xs text-smoke-400">
            {t('leaderboard.online.wins', { count: wins })}
          </span>
        )}
      />
    </>
  );
}
