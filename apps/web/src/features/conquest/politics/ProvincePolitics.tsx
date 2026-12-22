import { useTranslation } from 'react-i18next';
import {
  CAMPAIGN_COSTS,
  NOMINEE_COST,
  RALLY,
  governorOutlook,
  hasRace,
  heldProvinces,
  inCampaign,
  leadershipError,
} from '@republica/game-engine';
import type { ConquestProvince, ConquestState } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';

interface ProvincePoliticsProps {
  game: ConquestState;
  province: ConquestProvince;
}

function RallyAction({ game, province }: ProvincePoliticsProps) {
  const { t } = useTranslation();
  if (!inCampaign(game) || !hasRace(game)) return null;
  const [min, max] = RALLY.momentum;
  return (
    <ActionButton game={game} action={{ type: 'rally', province: province.id }} cost={CAMPAIGN_COSTS.rally}>
      {t('conquest.campaign.rally')}
      <small className="conquest-action-effects">
        {t('conquest.campaign.rallyEffects', { support: RALLY.support, renown: RALLY.renown, min, max })}
      </small>
    </ActionButton>
  );
}

function NomineeAction({ game, province }: ProvincePoliticsProps) {
  const { t } = useTranslation();
  if (leadershipError(game) || province.id === game.player.home) return null;
  const { share, rival } = governorOutlook(game, province);
  const name = game.politics!.nominees[province.id];
  if (name && heldProvinces(game).includes(province.id)) {
    return <p className="conquest-muted">{t('conquest.nominee.governing', { name })}</p>;
  }
  if (name) {
    return <p className="conquest-muted">{t('conquest.nominee.running', { name, share, rival })}</p>;
  }
  return (
    <ActionButton
      game={game}
      action={{ type: 'nominate_governor', province: province.id }}
      cost={NOMINEE_COST}
    >
      {t('conquest.nominee.name')}
      <small className="conquest-action-effects">{t('conquest.nominee.outlook', { share, rival })}</small>
    </ActionButton>
  );
}

/** Party business in the selected province: campaign rallies and candidates for governor. */
export function ProvincePolitics(props: ProvincePoliticsProps) {
  return (
    <>
      <RallyAction {...props} />
      <NomineeAction {...props} />
    </>
  );
}
