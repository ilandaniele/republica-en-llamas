import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { RUNGS } from '@republica/game-engine';
import { Icon } from '../../../../components/Icon.js';

/** The steps from calm to war, climbing to the right, with the current one named. */
export function EscalationLadder({ tension }: { tension: number }) {
  const { t } = useTranslation();
  const rungName = (step: number) => t(`conquest.world.rung.${RUNGS[step]}`);
  return (
    <section className="nations-gauge" aria-label={t('conquest.world.nations.ladder')}>
      <p>
        <Icon name="flame" />
        <span className="sr-only">{t('conquest.world.nations.tensionShort')}: </span>
        <strong key={tension}>{rungName(tension)}</strong>
        <span className="sr-only">
          . {t('conquest.world.nations.step', { step: tension + 1, total: RUNGS.length })}
        </span>
      </p>
      <ol className="nations-ladder" aria-hidden="true">
        {RUNGS.map((rung, step) => (
          <li
            key={rung}
            data-heat={rung === 'war' ? 'war' : step >= 3 ? 'hot' : 'mild'}
            data-reached={step <= tension}
            title={rungName(step)}
            style={{ '--step': step } as CSSProperties}
          />
        ))}
      </ol>
    </section>
  );
}
