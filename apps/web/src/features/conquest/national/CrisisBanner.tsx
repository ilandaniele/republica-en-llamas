import { useTranslation } from 'react-i18next';
import { crisisStage, turnsUntilWar } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import '../orders/orders.css';

/** Warns that the country is collapsing, and how long is left to stop the war. */
export function CrisisBanner({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const stage = crisisStage(game);
  if (!stage || game.isOver) return null;
  return (
    <section className="conquest-crisis" data-stage={stage} role="status">
      <h2>{t('conquest.crisis.title')}</h2>
      <p>
        {t(`conquest.crisis.${stage}`)}{' '}
        <strong>{t('conquest.crisis.countdown', { turns: turnsUntilWar(game) })}</strong>
      </p>
    </section>
  );
}
