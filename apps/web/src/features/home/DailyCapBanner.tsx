import { useTranslation } from 'react-i18next';
import { useGameStore } from '../../stores/gameStore.js';
import { useEntitlements } from '../../hooks/useEntitlements.js';
import { StoreLink } from '../../components/StoreLink.js';

// The server owns the daily cap: start-run answers 429 'daily_cap' once it is reached.
export function DailyCapBanner() {
  const { t } = useTranslation();
  const dailyCapReached = useGameStore((s) => s.runTicketError === 'daily_cap');
  const { hasPremium } = useEntitlements();
  if (!dailyCapReached) return null;

  return (
    <div
      role="status"
      className="mb-4 rounded-xl border border-crimson-700 bg-crimson-900/40 p-4 text-center"
    >
      <p className="mb-1 font-mono text-sm font-bold text-crimson-300">⏰ {t('store.dailyCap.title')}</p>
      <p className="mb-3 font-mono text-xs text-smoke-400">
        {t(hasPremium ? 'store.dailyCap.body' : 'store.dailyCap.bodyUnlock')}
      </p>
      {!hasPremium && <StoreLink />}
    </div>
  );
}
