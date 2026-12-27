import { useTranslation } from 'react-i18next';
import {
  TECHNOLOGIES,
  hasTech,
  holdsPresidency,
  openTechnologies,
  scienceIncome,
  technologyOf,
  turnsToFinish,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';

function CurrentProject({ game, id }: { game: ConquestState; id: string }) {
  const { t } = useTranslation();
  const { cost } = technologyOf(id);
  const progress = Math.min(cost, Math.floor(game.world!.research.progress));
  return (
    <>
      <h3>{t('conquest.world.science.nowTitle', { tech: t(`conquest.world.tech.${id}`) })}</h3>
      <span className="science-track" aria-hidden="true">
        <span style={{ width: `${(progress / cost) * 100}%` }} />
      </span>
      <p>
        {t('conquest.world.science.progress', { progress, cost })}.{' '}
        {t('conquest.world.science.turnsLeft', { count: turnsToFinish(game)! })}.
      </p>
    </>
  );
}

/** Why nothing is being studied: nobody chose, it was all done, or the rest is yet to be invented. */
function pauseOf(game: ConquestState): 'idle' | 'finished' | 'waiting' {
  if (openTechnologies(game).length) return 'idle';
  return TECHNOLOGIES.every(({ id }) => hasTech(game, id)) ? 'finished' : 'waiting';
}

function NoProject({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const pause = pauseOf(game);
  const hint = pause === 'idle' && !holdsPresidency(game) ? 'idleOther' : `${pause}Hint`;
  return (
    <>
      <h3>{t(`conquest.world.science.${pause}Title`)}</h3>
      <p>{t(`conquest.world.science.${hint}`)}</p>
    </>
  );
}

/** What the laboratories are on, how fast they go and how far the country got. */
export function ResearchStatus({ game }: { game: ConquestState }) {
  const { t, i18n } = useTranslation();
  const { current, done } = game.world!.research;
  return (
    <div className="science-status">
      <div className="science-now">
        {current ? <CurrentProject game={game} id={current} /> : <NoProject game={game} />}
        {!holdsPresidency(game) && <p>{t('conquest.world.science.onlyPresident')}</p>}
      </div>
      <dl>
        <div>
          <dt>{t('conquest.world.science.income')}</dt>
          <dd>{scienceIncome(game).toLocaleString(i18n.language)}</dd>
        </div>
        <div>
          <dt>{t('conquest.world.science.doneCount')}</dt>
          <dd>{t('conquest.world.science.doneOf', { done: done.length, total: TECHNOLOGIES.length })}</dd>
        </div>
      </dl>
    </div>
  );
}
