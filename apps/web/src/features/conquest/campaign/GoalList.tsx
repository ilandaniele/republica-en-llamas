import { useTranslation } from 'react-i18next';
import type { CampaignGoal } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import { goalText } from './campaignText.js';

function Goal({ goal }: { goal: CampaignGoal }) {
  const { t } = useTranslation();
  const { id, value, target, isMet } = goal;
  return (
    <li className="campaign-goal" data-met={isMet}>
      <span className="campaign-goal-mark" aria-hidden="true">
        {isMet && <Icon name="check" />}
      </span>
      <div>
        <strong>{goalText(t, goal)}</strong>
        <span className="campaign-goal-value tabular-nums">
          {isMet ? t('conquest.saga.met') : t('conquest.saga.value', { value, target })}
        </span>
        {!isMet && (
          <>
            {target > 1 && (
              <span className="campaign-goal-track" aria-hidden="true">
                <span style={{ transform: `scaleX(${value / target})` }} />
              </span>
            )}
            <p>{t(`conquest.saga.hint.${id}`)}</p>
          </>
        )}
      </div>
    </li>
  );
}

/** The goals of a chapter, each with what is missing and how to get there. */
export function GoalList({ goals }: { goals: readonly CampaignGoal[] }) {
  return (
    <ul className="campaign-goals">
      {goals.map((goal) => (
        <Goal key={goal.id} goal={goal} />
      ))}
    </ul>
  );
}
