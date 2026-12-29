import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { nextOffice } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../components/Icon.js';
import { ActionButton } from './ActionButton.js';
import { PartyDialog } from './PartyDialog.js';
import { officeName } from './labels.js';

/** The next step of a political career: finding a party, or running for the next office. */
export function CareerSteps({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [choosingParty, setChoosingParty] = useState(false);
  const { party, candidacy, status, office } = game.player;
  const target = nextOffice(office);
  return (
    <>
      {!party && (
        <button
          type="button"
          className="conquest-button"
          data-tone={game.world ? undefined : 'primary'}
          onClick={() => setChoosingParty(true)}
        >
          {game.world && <Icon name="podium" />}
          <span>
            <strong>
              {t('conquest.action.join')} / {t('conquest.action.found')}
            </strong>
            {game.world && <small>{t('conquest.world.ui.partyHint')}</small>}
          </span>
        </button>
      )}
      {target && party && !candidacy && status === 'active' && (
        <ActionButton game={game} action={{ type: 'run_for_office' }} icon="ballot">
          <strong>{t('conquest.action.run', { office: officeName(t, target) })}</strong>
        </ActionButton>
      )}
      {choosingParty && <PartyDialog game={game} onClose={() => setChoosingParty(false)} />}
    </>
  );
}
