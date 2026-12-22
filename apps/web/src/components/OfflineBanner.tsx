import { useTranslation } from 'react-i18next';
import { isOfflineMode } from '../lib/api.js';
import { useOnline } from '../hooks/useOnline.js';
import { isPlaytestMode } from '../lib/playtest.js';

export function OfflineBanner() {
  const { t } = useTranslation();
  const online = useOnline();
  if (online && !isOfflineMode && !isPlaytestMode) return null;

  return (
    <div role="status" className="w-full bg-navy-800 px-4 py-2 text-center text-base text-smoke-100">
      {t(isPlaytestMode ? 'offline.playtest' : 'offline.banner')}
    </div>
  );
}
