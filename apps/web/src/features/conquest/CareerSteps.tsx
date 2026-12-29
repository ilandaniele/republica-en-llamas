import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { needsSection } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../components/Icon.js';
import { PartyDialog } from './PartyDialog.js';
import { CareerTrack } from './politics/CareerTrack.js';
import { OfficeChoice } from './politics/OfficeChoice.js';
import { SectionAction } from './politics/SectionAction.js';
import './politics/career.css';

/** The next step of a political career: a party, its local section, or an office to stand for. */
export function CareerSteps({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const [choosingParty, setChoosingParty] = useState(false);
  const { party, candidacy, status, office } = game.player;
  const canStand = party && !candidacy && status === 'active' && office !== 'presidente';
  return (
    <>
      {status === 'active' && !candidacy && office !== 'presidente' && <CareerTrack game={game} />}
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
      {canStand && (needsSection(game) ? <SectionAction game={game} /> : <OfficeChoice game={game} />)}
      {choosingParty && <PartyDialog game={game} onClose={() => setChoosingParty(false)} />}
    </>
  );
}
