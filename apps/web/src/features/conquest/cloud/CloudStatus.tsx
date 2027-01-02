import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../hooks/useAuth.js';
import { useConquestStore } from '../conquestStore.js';
import { useCloudSyncStore } from './cloudSync.js';

/** Where the game is saved right now and, for accounts, whether it is out of the ranking. */
export function CloudStatus() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const status = useCloudSyncStore((s) => s.status);
  const isStored = useConquestStore((s) => s.isStored);
  const isUnranked = useConquestStore((s) => !s.record?.ticketId);
  const isLost = !isStored && status !== 'synced';
  const place = status === 'off' ? 'local' : status;
  return (
    <p className="conquest-cloud-status" data-status={isLost ? 'failed' : status} role="status">
      {t(`conquest.cloud.${isLost ? 'nowhere' : place}`)}
      {user && isUnranked && ` · ${t('conquest.rank.out')}`}
    </p>
  );
}
