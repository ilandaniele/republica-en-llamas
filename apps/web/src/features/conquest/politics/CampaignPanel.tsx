import { useTranslation } from 'react-i18next';
import { ADS_MOMENTUM, CAMPAIGN_COSTS, electionPoll, hasRace, inCampaign } from '@republica/game-engine';
import type { ConquestState, Contender } from '@republica/game-engine';
import { ActionButton } from '../ActionButton.js';
import { effectChips, partyName, signed } from '../labels.js';
import { partyColor } from '../../../components/country-map/palette.js';

function PollRow({ game, contender }: { game: ConquestState; contender: Contender }) {
  const { t } = useTranslation();
  const { party, name, share } = contender;
  return (
    <li>
      <span className="conquest-poll-name">
        {name} <small>{partyName(t, party, game)}</small>
      </span>
      <span className="conquest-support-value">{share}%</span>
      <span className="conquest-support-track" aria-hidden="true">
        <span
          className="conquest-support-fill"
          style={{ transform: `scaleX(${share / 100})`, background: partyColor(party, game) }}
        />
      </span>
    </li>
  );
}

/** The last turns before an election: this turn's poll and what money can do about it. */
export function CampaignPanel({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  if (!inCampaign(game)) return null;
  const { contenders, undecided } = electionPoll(game);
  const { momentum } = game.politics!;
  return (
    <section className="conquest-campaign" aria-labelledby="conquest-campaign-title">
      <h2 id="conquest-campaign-title" className="conquest-panel-heading">
        {t('conquest.campaign.title')}
      </h2>
      <p className="conquest-muted">
        {t('conquest.campaign.poll')}. {t('conquest.campaign.pollHint')}
      </p>
      <ul className="conquest-poll">
        {contenders.map((contender) => (
          <PollRow key={contender.party} game={game} contender={contender} />
        ))}
        <li>
          <span className="conquest-poll-name">{t('conquest.campaign.undecided')}</span>
          <span className="conquest-support-value">{undecided}%</span>
        </li>
      </ul>
      {hasRace(game) && (
        <>
          <p className="conquest-hud-line">{t('conquest.campaign.momentum', { value: signed(momentum) })}</p>
          <ActionButton game={game} action={{ type: 'buy_ads' }} cost={CAMPAIGN_COSTS.ads}>
            {t('conquest.campaign.ads')}
            <small className="conquest-action-effects">
              {effectChips(t, { momentum: ADS_MOMENTUM }).join(' · ')}
            </small>
          </ActionButton>
        </>
      )}
    </section>
  );
}
