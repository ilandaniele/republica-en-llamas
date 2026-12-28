import { useTranslation } from 'react-i18next';
import { GOAL_REWARD } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { useSoundCue } from '../../../hooks/useSounds.js';
import { useConquestStore } from '../conquestStore.js';
import { goalText } from './campaignText.js';
import type { Feat } from './feats.js';

function GoalsMet({ goals }: Pick<Feat, 'goals'>) {
  const { t } = useTranslation();
  const told = useConquestStore((s) => s.toldFeat);
  useSoundCue('playGoalMet');
  return (
    <div className="goal-notice" onAnimationEnd={told}>
      <Icon name="check" />
      <p>
        {goals.map((goal) => (
          <strong key={goal.id}>{t('conquest.saga.goalMet', { goal: goalText(t, goal) })}</strong>
        ))}
        <span>{t('conquest.saga.goalReward', { funds: GOAL_REWARD.funds * goals.length })}</span>
      </p>
    </div>
  );
}

/** Tells the goals a move met, once the table is clear; it fades away by itself. */
export function GoalNotice() {
  const feat = useConquestStore((s) => s.feat);
  return (
    <div className="goal-notice-place" role="status">
      {feat && <GoalsMet key={feat.goals.map(({ id }) => id).join()} goals={feat.goals} />}
    </div>
  );
}
