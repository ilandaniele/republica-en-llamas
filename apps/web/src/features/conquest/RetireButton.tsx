import { useTranslation } from 'react-i18next';
import { worldActionError } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ConfirmAction } from './ConfirmAction.js';
import { useConquestStore } from './conquestStore.js';

/** Closes a story that has no last turn, keeping its score and biography. */
export function RetireButton({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const command = useConquestStore((s) => s.command);
  if (worldActionError(game, { type: 'retire' })) return null;
  return (
    <ConfirmAction
      label={t('conquest.crime.retire')}
      hint={t('conquest.help.retireHint')}
      question={t('conquest.crime.retireQuestion')}
      confirmLabel={t('conquest.crime.retire')}
      onConfirm={() => command({ type: 'retire' })}
    />
  );
}
