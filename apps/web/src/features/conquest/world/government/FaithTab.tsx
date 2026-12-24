import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CREEDS,
  FAITHS,
  FAITH_BILL,
  faithShock,
  holdsPresidency,
  nationalFaith,
} from '@republica/game-engine';
import type { ConquestState, Faith } from '@republica/game-engine';
import { SendBill } from './SendBill.js';
import { VoteEstimate } from './VoteEstimate.js';
import { estimateVotes } from './votes.js';

function Communities({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { official } = game.world!;
  const shares = FAITHS.map((faith) => ({ faith, share: nationalFaith(game, faith) })).sort(
    (a, b) => b.share - a.share,
  );
  return (
    <section className="gov-communities" aria-labelledby="gov-faith-title">
      <h3 id="gov-faith-title">
        {official
          ? t('conquest.world.government.officialNow', { faith: t(`conquest.world.faith.${official}`) })
          : t('conquest.world.government.secularNow')}
      </h3>
      <p>{t('conquest.world.government.shares')}</p>
      <ul>
        {shares.map(({ faith, share }) => (
          <li key={faith}>
            <span className="gov-faith-name">{t(`conquest.world.faith.${faith}`)}</span>
            <strong>{Math.round(share)}%</strong>
            <span className="gov-faith-track" aria-hidden="true">
              <span style={{ width: `${share}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** How many provinces would take a change badly and how many well. */
function shockOf(game: ConquestState, faith: Faith) {
  const shocks = Object.keys(game.provinces).map((id) =>
    faithShock(game, id, faith === 'none' ? null : faith),
  );
  return { up: shocks.filter((shock) => shock > 0).length, down: shocks.filter((shock) => shock < 0).length };
}

const OPTIONS: readonly Faith[] = ['none', ...CREEDS];

function Proposal({ game, onSent }: { game: ConquestState; onSent: () => void }) {
  const { t } = useTranslation();
  const current = game.world!.official ?? 'none';
  const [faith, setFaith] = useState<Faith>(current);
  return (
    <section className="gov-proposal">
      <fieldset>
        <legend>
          <h3>{t('conquest.world.government.faithTitle')}</h3>
        </legend>
        <p>{t('conquest.world.government.faithHint')}</p>
        {OPTIONS.map((option) => (
          <label key={option} className="gov-option">
            <input
              type="radio"
              name="gov-faith"
              checked={option === faith}
              onChange={() => setFaith(option)}
            />
            <span className="gov-faith-name">
              {t(option === 'none' ? 'conquest.world.government.secular' : `conquest.world.faith.${option}`)}
            </span>
            {option === current && <small>{t('conquest.world.government.current')}</small>}
          </label>
        ))}
      </fieldset>
      {faith !== current && (
        <>
          <VoteEstimate estimate={estimateVotes(game, { bill: FAITH_BILL, faith })} />
          <p>{t('conquest.world.government.shock', shockOf(game, faith))}</p>
          <SendBill game={game} bill={FAITH_BILL} faith={faith} onSent={onSent} />
        </>
      )}
    </section>
  );
}

/** The communities of the country and how the state stands towards them. */
export function FaithTab({ game, onSent }: { game: ConquestState; onSent: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="gov-faith">
      <Communities game={game} />
      {holdsPresidency(game) ? (
        <Proposal game={game} onSent={onSent} />
      ) : (
        <p>{t('conquest.world.government.faithOther')}</p>
      )}
    </div>
  );
}
