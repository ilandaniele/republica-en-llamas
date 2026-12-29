import { useTranslation } from 'react-i18next';
import { CONQUEST_COSTS, commandedProvinces } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from '../../ActionButton.js';
import { CivilWarAction } from '../../CivilWarAction.js';
import { UprisingPanel } from '../../UprisingPanel.js';

/** What is settled with weapons: supplies, cells and the civil war. */
export function ForceActions({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  return (
    <>
      {commandedProvinces(game).length > 0 && (
        <ActionButton
          game={game}
          action={{ type: 'develop_supplies' }}
          cost={CONQUEST_COSTS.supplies}
          tone="war"
          icon="crate"
        >
          <strong>{t('conquest.action.supplies')}</strong>
        </ActionButton>
      )}
      <CivilWarAction game={game} />
      <UprisingPanel game={game} />
    </>
  );
}
