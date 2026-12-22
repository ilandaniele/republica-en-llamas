import { useTranslation } from 'react-i18next';
import { keyDecisions } from '@republica/game-engine';
import type { TurnEvent } from '@republica/game-engine';

export function NewspaperRecap({ history }: { history: readonly TurnEvent[] }) {
  const { t } = useTranslation();
  const decisions = keyDecisions(history);
  if (decisions.length === 0) return null;

  return (
    <section className="newspaper-section" aria-labelledby="newspaper-recap-title">
      <h3 id="newspaper-recap-title">{t('newspaper.recap')}</h3>
      <ol className="newspaper-recap">
        {decisions.map((decision) => (
          <li key={decision.turn}>
            <strong>{t('newspaper.recapTurn', { turn: decision.turn })}</strong> {t(decision.titleKey)}:{' '}
            <span>{t('newspaper.recapChoice', { choice: t(decision.choiceKey) })}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
