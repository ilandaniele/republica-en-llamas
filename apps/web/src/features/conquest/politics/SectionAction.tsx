import { useTranslation } from 'react-i18next';
import { SECTION_COST, sectionChance } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';

/** Standing to chair the party's local section, with the odds among its members. */
export function SectionAction({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  return (
    <ActionButton game={game} action={{ type: 'call_internal' }} cost={SECTION_COST} icon="podium">
      <strong>{t('conquest.career.section')}</strong>
      <small>{t('conquest.career.sectionHint')}</small>
      <small>{t('conquest.own.internalChance', { chance: Math.round(sectionChance(game) * 100) })}</small>
    </ActionButton>
  );
}
