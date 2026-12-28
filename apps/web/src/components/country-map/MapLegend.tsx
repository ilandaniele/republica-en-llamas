import { useTranslation } from 'react-i18next';
import { CONQUEST_PARTIES } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { partyName } from './labels.js';
import { LENS_STEPS } from './map/mapLens.js';
import type { MapLens } from './map/mapLens.js';
import { partyColor } from './palette.js';
import './countryMap.css';

const UCR_SWATCH = 'repeating-linear-gradient(45deg, #e5484d 0 4px, #fdf2f2 4px 6px)';

export function MapLegend({ game, lens = 'party' }: { game: ConquestState; lens?: MapLens }) {
  const { t } = useTranslation();
  if (lens !== 'party')
    return (
      <section className="conquest-legend" aria-label={t(`conquest.map.lens.${lens}`)}>
        <ul>
          {LENS_STEPS[lens].map(({ name, color }) => (
            <li key={name}>
              <span className="conquest-swatch" style={{ background: color }} aria-hidden="true" />
              <span className="conquest-legend-step">{t(name)}</span>
            </li>
          ))}
        </ul>
        <p className="conquest-muted">{t(`conquest.map.lens.${lens}Hint`)}</p>
      </section>
    );
  const parties = CONQUEST_PARTIES.filter((party) => party !== 'player' || game.playerParty);
  return (
    <section className="conquest-legend" aria-labelledby="conquest-legend-title">
      <h2 id="conquest-legend-title" className="sr-only">
        {t('conquest.legend')}
      </h2>
      <ul>
        {parties.map((party) => (
          <li key={party}>
            <span
              className="conquest-swatch"
              style={{
                background:
                  party === 'ucr' && !game.customParties?.ucr ? UCR_SWATCH : partyColor(party, game),
              }}
              aria-hidden="true"
            />
            {partyName(t, party, game)}
          </li>
        ))}
      </ul>
      <p className="conquest-muted">{t('conquest.help.mark.badge')}</p>
      {game.warMode && (
        <p className="conquest-muted">
          {t('conquest.legend.rebels')} · {t('conquest.legend.foreign')}
        </p>
      )}
    </section>
  );
}
