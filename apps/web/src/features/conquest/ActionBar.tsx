import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { CONQUEST_COSTS, commandedProvinces } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { ActionButton } from './ActionButton.js';
import { CareerSteps } from './CareerSteps.js';
import { MoneyActions } from './MoneyActions.js';
import { MeasuresPanel } from './national/MeasuresPanel.js';
import { SpentActions } from './OutcomeNotice.js';
import { PathPanel } from './PathPanel.js';
import { CivilWarAction } from './CivilWarAction.js';
import { UprisingPanel } from './UprisingPanel.js';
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

/** Orders that do not depend on the selected province. In the living world, those of the player themselves are on their card. */
export function ActionBar({ game, children }: { game: ConquestState; children?: ReactNode }) {
  const { t } = useTranslation();
  if (game.household) {
    return (
      <section className="conquest-actionbar" aria-label={t('conquest.hud.actions')}>
        <SpentActions actionPoints={game.actionPoints} />
        <h2 className="side-title">{t('conquest.help.group.job')}</h2>
        <PathPanel game={game} />
        {!game.world && <VoterActions game={game} />}
        <CampaignPanel game={game} />
        {children}
      </section>
    );
  }
  const { party, allies } = game.player;
  const leads = commandedProvinces(game).length > 0;
  return (
    <section className="conquest-actionbar" aria-label={t('conquest.hud.actions')}>
      <SpentActions actionPoints={game.actionPoints} />
      <ActionGroup title={t('conquest.help.group.job')}>
        <PathPanel game={game} />
      </ActionGroup>
      <ActionGroup title={t('conquest.help.group.career')}>
        {!game.world && <CareerSteps game={game} />}
        <CampaignPanel game={game} />
        {party && allies.length < 2 && <AllianceAction game={game} />}
        <PartyPanel game={game} />
      </ActionGroup>
      <ActionGroup title={t('conquest.help.group.money')}>
        {!game.world && <MoneyActions game={game} />}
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
    </section>
  );
}
