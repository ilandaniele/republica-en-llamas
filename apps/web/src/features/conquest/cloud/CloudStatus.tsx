import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../hooks/useAuth.js';
import { useConquestStore } from '../conquestStore.js';
import { useCloudSyncStore } from './cloudSync.js';

/** Where the game is saved right now and, for accounts, whether it is out of the ranking. */
export function CloudStatus() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const status = useCloudSyncStore((s) => s.status);
  const isUnranked = useConquestStore((s) => !s.record?.ticketId);
  return (
    <p className="conquest-cloud-status" data-status={status} role="status">
      {t(status === 'off' ? 'conquest.cloud.local' : `conquest.cloud.${status}`)}
      {user && isUnranked && ` · ${t('conquest.rank.out')}`}
    </p>
  );
}
