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

/** Orders that serve the same purpose, under its name; a group with nothing to offer does not show. */
function ActionGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="action-group">
      <h2 className="side-title">{title}</h2>
      {children}
    </div>
  );
}

/** Career, security and war actions that do not depend on the selected province, plus the way to end the turn. */
export function ActionBar({ game, children }: { game: ConquestState; children?: ReactNode }) {
  const { t } = useTranslation();
  const [choosingParty, setChoosingParty] = useState(false);
  const target = nextOffice(game.player.office);
  if (game.household) {
    return (
      <section className="conquest-actionbar" aria-label={t('conquest.hud.actions')}>
        <SpentActions actionPoints={game.actionPoints} />
        <h2 className="side-title">{t('conquest.help.group.job')}</h2>
        <PathPanel game={game} />
        <VoterActions game={game} />
        <CampaignPanel game={game} />
        {children}
      </section>
    );
  }
  const { party, allies, candidacy, status } = game.player;
  const leads = commandedProvinces(game).length > 0;
  return (
    <section className="conquest-actionbar" aria-label={t('conquest.hud.actions')}>
      <SpentActions actionPoints={game.actionPoints} />
      <ActionGroup title={t('conquest.help.group.job')}>
        <PathPanel game={game} />
      </ActionGroup>
      <ActionGroup title={t('conquest.help.group.career')}>
        {!party && (
          <button
            type="button"
            className="conquest-button"
            data-tone="primary"
            onClick={() => setChoosingParty(true)}
          >
            {t('conquest.action.join')} / {t('conquest.action.found')}
          </button>
        )}
        {target && party && !candidacy && status === 'active' && (
          <ActionButton game={game} action={{ type: 'run_for_office' }}>
            {t('conquest.action.run', { office: officeName(t, target) })}
          </ActionButton>
        )}
        <CampaignPanel game={game} />
        {party && allies.length < 2 && <AllianceAction game={game} />}
        <PartyPanel game={game} />
      </ActionGroup>
      <ActionGroup title={t('conquest.help.group.money')}>
        <ActionButton game={game} action={{ type: 'fundraise' }}>
          {t('conquest.action.fundraise')}
        </ActionButton>
        <ActionButton game={game} action={{ type: 'hire_security' }} cost={CONQUEST_COSTS.security}>
          {t('conquest.action.security')}
        </ActionButton>
      </ActionGroup>
      <ActionGroup title={t('conquest.help.group.government')}>
        <MeasuresPanel game={game} />
      </ActionGroup>
      <ActionGroup title={t('conquest.help.group.force')}>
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
        <UprisingPanel game={game} />
      </ActionGroup>
      {children}
      {choosingParty && <PartyDialog game={game} onClose={() => setChoosingParty(false)} />}
    </section>
  );
}
