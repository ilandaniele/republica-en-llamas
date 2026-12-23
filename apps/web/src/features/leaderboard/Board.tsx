import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth.js';
import { formatNumber } from '../../lib/locale.js';
import './leaderboard.css';

interface BoardEntry {
  id: string;
  /** Marks your own row; boards that publish no ids leave it out. */
  user_id?: string | undefined;
  username: string;
  score: number;
}

interface BoardProps<T extends BoardEntry> {
  entries: T[] | undefined;
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
  emptyText?: string;
  /** What each mode shows under the name. */
  renderSubtitle?: (entry: T) => ReactNode;
  /** What each mode shows between the name and the score. */
  renderDetail?: (entry: T) => ReactNode;
}

export function Board<T extends BoardEntry>({
  entries,
  isLoading,
  error,
  onRetry,
  emptyText,
  renderSubtitle,
  renderDetail,
}: BoardProps<T>) {
  const { t } = useTranslation();
  const { user } = useAuth();
  if (isLoading) return <p className="board-notice animate-pulse">{t('leaderboard.loading')}</p>;
  if (error) {
    return (
      <div role="alert" className="board-notice">
        <p>{t('leaderboard.failed')}</p>
        <button type="button" className="play-button" data-tone="secondary" onClick={onRetry}>
          {t('common.retry')}
        </button>
      </div>
    );
  }
  if (!entries?.length) return <p className="board-notice">{emptyText ?? t('leaderboard.empty')}</p>;
  return (
    <ol className="board">
      {entries.map((entry, index) => {
        const isCurrentUser = !!user && user.id === entry.user_id;
        return (
          <li key={entry.id} data-podium={index < 3 ? index + 1 : undefined} data-you={isCurrentUser}>
            <span className="board-rank">{index + 1}</span>
            <div className="board-player">
              <strong>{entry.username}</strong>
              {isCurrentUser && <span className="board-you">{t('leaderboard.you')}</span>}
              {renderSubtitle?.(entry)}
            </div>
            {renderDetail?.(entry)}
            <span className="board-score">{formatNumber(entry.score)}</span>
          </li>
        );
      })}
    </ol>
  );
}
