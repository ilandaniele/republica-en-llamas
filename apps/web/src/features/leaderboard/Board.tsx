import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { m } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth.js';
import { formatNumber } from '../../lib/locale.js';

interface BoardEntry {
  id: string;
  /** Marks your own row; boards that publish no ids leave it out. */
  user_id?: string;
  username: string;
  score: number;
}

interface BoardProps<T extends BoardEntry> {
  entries: T[] | undefined;
  isLoading: boolean;
  error: Error | null;
  emptyText?: string;
  onRetry?: () => void;
  /** What each mode shows under the name. */
  renderSubtitle?: (entry: T) => ReactNode;
  /** What each mode shows between the name and the score. */
  renderDetail?: (entry: T) => ReactNode;
}

const RANK_COLORS = ['text-gold-400', 'text-smoke-400', 'text-yellow-700'];

export function Board<T extends BoardEntry>({
  entries,
  isLoading,
  error,
  emptyText,
  onRetry,
  renderSubtitle,
  renderDetail,
}: BoardProps<T>) {
  const { t } = useTranslation();
  const { user } = useAuth();
  if (isLoading)
    return (
      <div className="animate-pulse py-12 text-center font-mono text-smoke-400">
        {t('leaderboard.loading')}
      </div>
    );
  return (
    <>
      {error && (
        <div role="alert" className="py-12 text-center font-mono text-sm text-crimson-400">
          {t('leaderboard.failed')}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mx-auto mt-4 block min-h-11 rounded-lg border border-navy-600 bg-navy-800 px-4 text-smoke-100 transition-transform duration-150 active:scale-[0.97]"
            >
              {t('leaderboard.retry')}
            </button>
          )}
        </div>
      )}
      {entries?.length === 0 && (
        <div className="py-12 text-center font-mono text-smoke-500">
          {emptyText ?? t('leaderboard.empty')}
        </div>
      )}
      <div className="space-y-2">
        {entries?.map((entry, index) => {
          const isCurrentUser = !!user && user.id === entry.user_id;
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
              <div
                className={`w-8 text-center font-mono text-lg font-bold ${RANK_COLORS[index] ?? 'text-smoke-600'}`}
              >
                {index + 1}
              </div>
              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <span
                  className={`font-serif font-bold ${isCurrentUser ? 'text-gold-300' : 'text-smoke-100'}`}
                >
                  {entry.username}
                </span>
                {isCurrentUser && (
                  <span className="ml-2 inline-block rounded bg-gold-600 px-2 py-0.5 font-mono text-xs text-navy-900">
                    {t('leaderboard.you')}
                  </span>
                )}
                {renderSubtitle?.(entry)}
              </div>
              {renderDetail?.(entry)}
              <div className="w-20 shrink-0 text-right font-mono font-bold text-gold-400 sm:w-24">
                {formatNumber(entry.score)}
              </div>
            </m.div>
          );
        })}
      </div>
    </>
  );
}
