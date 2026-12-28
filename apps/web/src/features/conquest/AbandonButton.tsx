import { useTranslation } from 'react-i18next';
import { ConfirmAction } from './ConfirmAction.js';
import { useConquestStore } from './conquestStore.js';

export function AbandonButton() {
  const { t } = useTranslation();
  const abandon = useConquestStore((s) => s.abandon);
  return (
    <ConfirmAction
      label={t('conquest.abandon')}
      hint={t('conquest.help.abandonHint')}
      question={t('conquest.abandonConfirm')}
      confirmLabel={t('conquest.abandon')}
      onConfirm={abandon}
    />
  );
}
