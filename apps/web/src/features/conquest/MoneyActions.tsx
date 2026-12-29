import { useTranslation } from 'react-i18next';
import { CONQUEST_COSTS } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';

/** Ways to get funds and to spend them on staying safe. */
export function MoneyActions({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  return (
    <>
      <ActionButton game={game} action={{ type: 'fundraise' }}>
        {t('conquest.action.fundraise')}
      </ActionButton>
      <ActionButton game={game} action={{ type: 'hire_security' }} cost={CONQUEST_COSTS.security}>
        {t('conquest.action.security')}
      </ActionButton>
    </>
  );
}
