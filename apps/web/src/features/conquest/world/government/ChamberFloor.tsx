import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { CHAMBER_SEATS } from '@republica/game-engine';
import type { ConquestState, VoteCount } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';
import type { Translate } from '../../labels.js';
import { nationName } from '../worldLabels.js';
import { Hemicycle } from './Hemicycle.js';
import { currentChamber, seatedBenches, seatsInOrder, votedBenches } from './votes.js';

function motionName(t: Translate, { bill, nation, faith }: VoteCount): string {
  if (faith === 'none') return t('conquest.world.government.secular');
  const name = t(`conquest.world.bill.${bill}`);
  if (faith) return `${name}, ${t(`conquest.world.faith.${faith}`)}`;
  return nation
    ? t('conquest.world.government.withNation', { bill: name, nation: nationName(nation) })
    : name;
}

const absent = ({ blocs }: VoteCount) => blocs.reduce((sum, { away }) => sum + away, 0);

function LastVote({ game, vote, isNew }: { game: ConquestState; vote: VoteCount; isNew: boolean }) {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const { yes, no, passed, turn, chamber } = vote;
  const away = absent(vote);

  useEffect(() => {
    if (!isNew) return;
    section.current?.scrollIntoView?.({ block: 'nearest' });
    title.current?.focus({ preventScroll: true });
  }, [isNew, vote]);

  return (
    <section className="gov-floor" ref={section} aria-labelledby="gov-floor-title">
      <h3 id="gov-floor-title" ref={title} tabIndex={-1} data-passed={passed}>
        <Icon name={passed ? 'checkCircle' : 'xCircle'} />
        <span>
          {t(`conquest.world.government.${passed ? 'passed' : 'rejected'}`, { bill: motionName(t, vote) })}
        </span>
      </h3>
      <p>
        {t('conquest.world.government.voteInfo', { chamber: t(`conquest.world.chamber.${chamber}`), turn })}
      </p>
      <div className="gov-chart">
        <Hemicycle
          key={`${turn}-${vote.bill}-${vote.faith}-${yes}`}
          game={game}
          seats={seatsInOrder(votedBenches(vote))}
          label={t('conquest.world.government.chartVote', { yes, no, away })}
          isRevealed={isNew}
        />
        <p className="gov-score">
          <span>
            <strong>{yes}</strong> {t('conquest.world.government.inFavour')}
          </span>
          <span>
            <strong>{no}</strong> {t('conquest.world.government.against')}
          </span>
        </p>
      </div>
    </section>
  );
}

function MakeUp({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const chamber = currentChamber(game);
  const seats = CHAMBER_SEATS[chamber];
  return (
    <section className="gov-floor" aria-labelledby="gov-floor-title">
      <h3 id="gov-floor-title">{t('conquest.world.government.makeup')}</h3>
      <p>
        {t('conquest.world.government.makeupInfo', {
          chamber: t(`conquest.world.chamber.${chamber}`),
          seats,
        })}
      </p>
      <div className="gov-chart">
        <Hemicycle
          game={game}
          seats={seatsInOrder(seatedBenches(game, chamber))}
          label={t('conquest.world.government.chartSeats', { seats })}
          isRevealed={false}
        />
        <p className="gov-score">
          <span>
            <strong>{seats}</strong> {t('conquest.world.government.seatsLabel')}
          </span>
        </p>
      </div>
    </section>
  );
}

/** The chamber's last vote or, before the first one, who sits in it. */
export function ChamberFloor({ game, isNew }: { game: ConquestState; isNew: boolean }) {
  const { vote } = game.world!;
  return vote ? <LastVote game={game} vote={vote} isNew={isNew} /> : <MakeUp game={game} />;
}
