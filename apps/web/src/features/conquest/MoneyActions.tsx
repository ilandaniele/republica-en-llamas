import { useTranslation } from 'react-i18next';
import { CONQUEST_COSTS, SECURITY_HIRE_GAIN } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { EffectChips } from './EffectChips.js';
import { effectMarks } from './labels.js';

/** Ways to get funds and to spend them on staying safe. */
export function MoneyActions({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  return (
    <>
      <ActionButton game={game} action={{ type: 'fundraise' }}>
        {t('conquest.action.fundraise')}
        {game.world && <small>{t('conquest.world.ui.fundraiseHint')}</small>}
      </ActionButton>
      <ActionButton game={game} action={{ type: 'hire_security' }} cost={CONQUEST_COSTS.security}>
        {t('conquest.action.security')}
        {game.world && <EffectChips marks={effectMarks(t, { security: SECURITY_HIRE_GAIN })} />}
      </ActionButton>
    </>
  );
}
