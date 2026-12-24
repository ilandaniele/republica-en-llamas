import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { RUNGS } from '@republica/game-engine';

/** The steps from calm to war, climbing to the right, with the current one named. */
export function EscalationLadder({ tension }: { tension: number }) {
  const { t } = useTranslation();
  const rungName = (step: number) => t(`conquest.world.rung.${RUNGS[step]}`);
  return (
    <section className="nations-ladder">
      <div className="nations-bar-row">
        <h4>{t('conquest.world.nations.ladder')}</h4>
        <span>{t('conquest.world.nations.step', { step: tension + 1, total: RUNGS.length })}</span>
      </div>
      <ol>
        {RUNGS.map((rung, step) => (
          <li
            key={rung}
            data-heat={rung === 'war' ? 'war' : step >= 3 ? 'hot' : 'mild'}
            data-reached={step <= tension}
            aria-current={step === tension ? 'step' : undefined}
            title={rungName(step)}
            style={{ '--step': step } as CSSProperties}
          >
            <span className="sr-only">{rungName(step)}</span>
          </li>
        ))}
      </ol>
      <p>
        <strong>{rungName(tension)}</strong>
        {tension + 1 < RUNGS.length && (
          <span>{t('conquest.world.nations.next', { rung: rungName(tension + 1) })}</span>
        )}
      </p>
    </section>
  );
}
