import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CONQUEST_COSTS, commandedProvinces, nextOffice } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { PartyDialog } from './PartyDialog.js';
import { MeasuresPanel } from './national/MeasuresPanel.js';
import { SpentActions } from './OutcomeNotice.js';
import { PathPanel } from './PathPanel.js';
import { CivilWarAction } from './CivilWarAction.js';
import { UprisingPanel } from './UprisingPanel.js';
import { officeName } from './labels.js';
import { AllianceAction } from './politics/AllianceAction.js';
import { CampaignPanel } from './politics/CampaignPanel.js';
import { VoterActions } from './voter/VoterActions.js';
import { PartyPanel } from './politics/PartyPanel.js';

/** Career, security and war actions that do not depend on the selected province, plus the way to end the turn. */
export function ActionBar({ game, children }: { game: ConquestState; children?: ReactNode }) {
  const { t } = useTranslation();
  const [choosingParty, setChoosingParty] = useState(false);
  const target = nextOffice(game.player.office);
  if (game.household) {
    return (
      <section className="conquest-actionbar" aria-label={t('conquest.hud.actions')}>
        <SpentActions actionPoints={game.actionPoints} />
        <PathPanel game={game} />
        <VoterActions game={game} />
        <CampaignPanel game={game} />
        {children}
      </section>
    );
  }
  const leads = commandedProvinces(game).length > 0;
  return (
    <section className="conquest-actionbar" aria-label={t('conquest.hud.actions')}>
      <SpentActions actionPoints={game.actionPoints} />
      <PathPanel game={game} />
      <div className="conquest-actionbar-grid">
        {!game.player.party && (
          <button
            type="button"
            className="conquest-button"
            data-tone="primary"
            onClick={() => setChoosingParty(true)}
          >
            {t('conquest.action.join')} / {t('conquest.action.found')}
          </button>
        )}
        <ActionButton game={game} action={{ type: 'fundraise' }}>
          {t('conquest.action.fundraise')}
        </ActionButton>
        {target && game.player.party && !game.player.candidacy && game.player.status === 'active' && (
          <ActionButton game={game} action={{ type: 'run_for_office' }}>
            {t('conquest.action.run', { office: officeName(t, target) })}
          </ActionButton>
        )}
        <ActionButton game={game} action={{ type: 'hire_security' }} cost={CONQUEST_COSTS.security}>
          {t('conquest.action.security')}
        </ActionButton>
        {leads && (
          <ActionButton
            game={game}
            action={{ type: 'develop_supplies' }}
            cost={CONQUEST_COSTS.supplies}
            tone="war"
          >
            {t('conquest.action.supplies')}
          </ActionButton>
        )}
        <CivilWarAction game={game} />
        {game.player.party && game.player.allies.length < 2 && <AllianceAction game={game} />}
      </div>
      <CampaignPanel game={game} />
      <PartyPanel game={game} />
      <UprisingPanel game={game} />
      <MeasuresPanel game={game} />
      {children}
      {choosingParty && <PartyDialog game={game} onClose={() => setChoosingParty(false)} />}
    </section>
  );
}
