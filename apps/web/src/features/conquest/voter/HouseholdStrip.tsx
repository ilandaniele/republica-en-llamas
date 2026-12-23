import { useTranslation } from 'react-i18next';
import {
  MAX_UNPAID_TURNS,
  SAVED_MONTHS,
  livingConditions,
  livingCost,
  livingPoints,
} from '@republica/game-engine';
import type { ConquestState, LivingCondition } from '@republica/game-engine';
import { Icon } from '../../../components/Icon.js';
import './voter.css';

/** How a citizen lives this turn: the month's bills and each thing that earns a point. */
export function HouseholdStrip({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  if (!game.household) return null;
  const { unpaidTurns } = game.household;
  const conditions = Object.entries(livingConditions(game)) as [LivingCondition, boolean][];
  return (
    <section className="conquest-economy household" aria-labelledby="household-title">
      <div className="conquest-economy-top">
        <h2 id="household-title" className="conquest-panel-heading">
          {t('conquest.voter.title')}
        </h2>
        <span>{t('conquest.voter.cost', { cost: livingCost(game) })}</span>
        <strong className="household-points">
          {t('conquest.voter.points', { points: livingPoints(game) })}
        </strong>
      </div>
      <ul className="household-conditions">
        {conditions.map(([id, isMet]) => (
          <li key={id} data-met={isMet}>
            <Icon name={isMet ? 'check' : 'x'} />
            <span className="sr-only">{t(isMet ? 'conquest.voter.met' : 'conquest.voter.missed')}: </span>
            {t(`conquest.voter.condition.${id}`)}
          </li>
        ))}
      </ul>
      <p className="conquest-muted">{t('conquest.voter.savingsHint', { months: SAVED_MONTHS })}</p>
      {unpaidTurns > 0 && (
        <p className="conquest-hud-warning" role="status">
          {t('conquest.voter.unpaid', { count: unpaidTurns, max: MAX_UNPAID_TURNS })}
        </p>
      )}
    </section>
  );
}
