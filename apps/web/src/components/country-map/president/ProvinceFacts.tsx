import { useTranslation } from 'react-i18next';
import { unrestLevel } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { partyName, provinceName } from '../labels.js';
import { partyColor } from '../palette.js';

/** How the picked province is doing, in the president's terms. */
export function ProvinceFacts({ map, id }: { map: ConquestState; id: string }) {
  const { t } = useTranslation();
  const province = map.provinces[id]!;
  const { governor, support, unrest, force } = province;
  const { party } = map.player;
  const facts = [
    [t('country.leads'), `${partyName(t, governor, map)}, ${Math.round(support[governor])}%`],
    ...(party ? [[t('country.yourSupport'), `${Math.round(support[party])}%`]] : []),
    [t('country.unrest'), `${unrest}, ${t(`conquest.unrest.${unrestLevel(province)}`).toLowerCase()}`],
    ...(force === 'state' ? [] : [[t('country.force'), t(`conquest.force.${force}`)]]),
  ] as const;
  return (
    <section className="country-facts" aria-live="polite">
      <h3>
        <span
          className="conquest-swatch"
          style={{ background: partyColor(governor, map) }}
          aria-hidden="true"
        />
        {provinceName(id)}
      </h3>
      <dl>
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
