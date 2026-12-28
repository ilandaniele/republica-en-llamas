import { useTranslation } from 'react-i18next';
import { campaignChapters, campaignProgress } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { GoalList } from './GoalList.js';
import { campaignSummary } from './campaignText.js';
import './campaign.css';

/** The whole road, one step per chapter: closed, under way or still to come. */
function ChapterRoad({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { chapter: place } = campaignProgress(game);
  return (
    <ol className="campaign-road">
      {campaignChapters(game).map((id, index) => (
        <li
          key={id}
          data-state={index < place ? 'done' : index === place ? 'now' : 'later'}
          aria-current={index === place ? 'step' : undefined}
        >
          <span aria-hidden="true">{index < place ? <Icon name="check" /> : index + 1}</span>
          {t(`conquest.saga.chapter.${id}`)}
        </li>
      ))}
    </ol>
  );
}

/** The chapter under way and its goals; the road of chapters goes below when there is room for it. */
export function Campaign({ game, hasRoad = false }: { game: ConquestState; hasRoad?: boolean }) {
  const { t } = useTranslation();
  const { chapter, goals, place, total } = campaignSummary(game);
  return (
    <div className="campaign">
      {chapter ? (
        <>
          <header>
            <h3>{t(`conquest.saga.chapter.${chapter}`)}</h3>
            <span>{t('conquest.saga.place', { chapter: place, total })}</span>
          </header>
          <p>{t(`conquest.saga.story.${chapter}`)}</p>
          <GoalList goals={goals} />
        </>
      ) : (
        <p className="campaign-finished">
          <Icon name="medal" />
          {t('conquest.saga.finishedShort')}
        </p>
      )}
      {hasRoad && (
        <section aria-labelledby="campaign-road-title">
          <h3 id="campaign-road-title">{t(`conquest.saga.name.${campaignProgress(game).id}`)}</h3>
          <ChapterRoad game={game} />
        </section>
      )}
    </div>
  );
}
