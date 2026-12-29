import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { provinceOf } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import type { IconName } from '../../../../components/Icon.js';
import { ActionButton } from '../../ActionButton.js';
import { CareerSteps } from '../../CareerSteps.js';
import { provinceName } from '../../labels.js';
import { AllianceAction } from '../../politics/AllianceAction.js';
import { CampaignPanel } from '../../politics/CampaignPanel.js';
import { PartyPanel } from '../../politics/PartyPanel.js';

const MAX_ALLIES = 2;

function Militate({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const province = provinceOf(game.world!.hero.cell);
  if (!game.player.party || !province) return null;
  return (
    <ActionButton game={game} action={{ type: 'militate', province }} icon="megaphone">
      <strong>{t('conquest.world.ui.militateIn', { place: provinceName(province) })}</strong>
      <small>{t('conquest.world.ui.militateHint')}</small>
    </ActionButton>
  );
}

function Fold({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <details className="deck-fold">
      <summary className="conquest-button">
        <Icon name={icon} />
        <span>
          <strong>{title}</strong>
        </span>
      </summary>
      {children}
    </details>
  );
}

/** The road to power: votes, a party, the next office and allies. */
export function PoliticsActions({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { party, allies } = game.player;
  if (game.household) return <CampaignPanel game={game} />;
  return (
    <>
      <CareerSteps game={game} />
      <Militate game={game} />
      <CampaignPanel game={game} />
      {party && allies.length < MAX_ALLIES && (
        <Fold icon="handshake" title={t('conquest.pact.current')}>
          <AllianceAction game={game} />
        </Fold>
      )}
      {party && game.politics && (
        <Fold icon="flag" title={t('conquest.play.ownParty')}>
          <PartyPanel game={game} />
        </Fold>
      )}
    </>
  );
}
