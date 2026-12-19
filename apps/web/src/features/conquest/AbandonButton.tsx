import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useConquestStore } from './conquestStore.js';

/** Two-step abandon: the first press asks, the second discards the saved run. */
export function AbandonButton() {
  const { t } = useTranslation();
  const abandon = useConquestStore((s) => s.abandon);
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button type="button" className="conquest-link" onClick={() => setConfirming(true)}>
        {t('conquest.abandon')}
      </button>
    );
  }
  return (
    <div className="conquest-abandon" role="group" aria-label={t('conquest.abandonConfirm')}>
      <span>{t('conquest.abandonConfirm')}</span>
      <button type="button" className="conquest-link" onClick={() => setConfirming(false)}>
        {t('conquest.partyDialog.cancel')}
      </button>
      <button type="button" className="conquest-link conquest-link-danger" onClick={abandon}>
        {t('conquest.abandon')}
      </button>
    </div>
  );
}
