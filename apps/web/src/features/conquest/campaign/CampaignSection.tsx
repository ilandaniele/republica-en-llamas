import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { useWorldStore } from '../world/worldStore.js';
import { Campaign } from './Campaign.js';
import { campaignSummary, goalText } from './campaignText.js';

/** On a desk, the campaign has its place in the side column. */
export function CampaignSection({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  if (game.isOver) return null;
  return (
    <section className="conquest-panel campaign-panel" aria-labelledby="campaign-title">
      <h2 id="campaign-title" className="side-title">
        {t('conquest.saga.title')}
      </h2>
      <Campaign game={game} />
    </section>
  );
}

/** On a phone, one line over the map: the next goal and how many are met. It opens the campaign. */
export function GoalBar({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const open = useWorldStore((s) => s.open);
  const { chapter, goals, met } = campaignSummary(game);
  if (game.isOver) return null;
  const next = goals.find(({ isMet }) => !isMet);
  const title = chapter ? t(`conquest.saga.chapter.${chapter}`) : t('conquest.saga.finished');
  const progress = t('conquest.saga.progress', { met, total: goals.length });
  const hint = chapter ? progress : t('conquest.saga.keepOn');
  return (
    <button
      type="button"
      className="goal-bar"
      aria-haspopup="dialog"
      aria-label={t('conquest.saga.open', { chapter: title, met, total: goals.length })}
      onClick={() => open('campaign')}
    >
      <Icon name="medal" />
      <span className="goal-bar-text">
        <strong>{title}</strong>
        <span>{next ? goalText(t, next) : hint}</span>
      </span>
      <span className="goal-bar-marks">
        {goals.map(({ id, isMet }) => (
          <span key={id} data-met={isMet} />
        ))}
      </span>
    </button>
  );
}
