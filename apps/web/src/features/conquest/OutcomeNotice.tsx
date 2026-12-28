import { useTranslation } from 'react-i18next';
import { useConquestStore } from './conquestStore.js';
import { EffectChips } from './EffectChips.js';
import { outcomeMarks } from './outcome.js';

/** Says what the last order did and how many actions are left; it fades away by itself. */
export function OutcomeNotice() {
  const { t } = useTranslation();
  const outcome = useConquestStore((s) => s.outcome);
  const marks = outcome ? outcomeMarks(t, outcome) : [];
  return (
    <div className="conquest-outcome" role="status">
      {outcome && !outcome.after.isOver && (
        <p key={outcome.take}>
          {marks.length ? <EffectChips marks={marks} /> : <strong>{t('conquest.outcome.done')}</strong>}
          <span>{t('conquest.outcome.left', { count: outcome.after.actionPoints })}</span>
        </p>
      )}
    </div>
  );
}

/** Why every button is off once the turn's actions are spent. */
export function SpentActions({ actionPoints }: { actionPoints: number }) {
  const { t } = useTranslation();
  if (actionPoints > 0) return null;
  return <p className="conquest-spent">{t('conquest.outcome.spent')}</p>;
}
