import { useTranslation } from 'react-i18next';
import { atomOf, doseHere, isStarving } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { cellName } from '../worldLabels.js';
import { Meter } from './Meter.js';

/** What the player has taken, what they take where they stand and where they could hide. */
export function BodyReport({ game }: { game: ConquestState }) {
  const { t } = useTranslation();
  const { dose, refuge } = atomOf(game);
  const taken = doseHere(game);
  return (
    <section aria-labelledby="atom-body">
      <h3 id="atom-body">{t('conquest.atom.you')}</h3>
      <Meter
        label={t('conquest.atom.dose')}
        value={dose}
        text={t('conquest.atom.doseValue', { value: Math.round(dose) })}
        tone="danger"
      />
      <p>{taken ? t('conquest.atom.doseHere', { count: taken }) : t('conquest.atom.doseClean')}</p>
      {(dose > 0 || taken > 0) && <p>{t('conquest.atom.doseHint')}</p>}
      <p>
        {refuge === null
          ? t('conquest.atom.noRefuge')
          : t('conquest.atom.refuge', { place: cellName(t, refuge) })}
      </p>
      {isStarving(game) && <p className="atom-warning">{t('conquest.atom.starving')}</p>}
    </section>
  );
}
