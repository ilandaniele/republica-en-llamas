import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useOnlineStore } from './onlineStore.js';

/** Two-step leave, like abandoning a solo game: leaving a running match is final. */
export function LeaveRoomButton() {
  const { t } = useTranslation();
  const leave = useOnlineStore((s) => s.leave);
  const [confirming, setConfirming] = useState(false);
  if (!confirming)
    return (
      <button type="button" className="conquest-link" onClick={() => setConfirming(true)}>
        {t('conquest.online.leave')}
      </button>
    );
  return (
    <div className="conquest-abandon" role="group" aria-label={t('conquest.online.leave')}>
      <span>{t('conquest.online.leaveConfirm')}</span>
      <button type="button" className="conquest-link conquest-link-danger" onClick={() => void leave()}>
        {t('conquest.online.leave')}
      </button>
      <button type="button" className="conquest-link" onClick={() => setConfirming(false)}>
        {t('conquest.partyDialog.cancel')}
      </button>
    </div>
  );
}
