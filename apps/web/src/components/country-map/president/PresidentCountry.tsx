import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { countryMood } from '@republica/game-engine';
import { usePersistentToggle } from '../../../hooks/usePersistentToggle.js';
import { MapLegend } from '../MapLegend.js';
import { ConquestMapView } from '../map/ConquestMapView.js';
import { CountryNews } from './CountryNews.js';
import { COUNTRY_MAP_ID } from './countryMapId.js';
import { ProvinceFacts } from './ProvinceFacts.js';
import { usePresidentMap } from './usePresidentMap.js';
import type { PresidentMapProps } from './usePresidentMap.js';
import './presidentCountry.css';

const NOBODY: readonly string[] = [];

/** The classic president's country: who would win each province today, where it burns and what each card changes. */
export default function PresidentCountry(props: PresidentMapProps) {
  const { t } = useTranslation();
  const panelId = useId();
  const [open, toggle] = usePersistentToggle('country.mapOpen', true);
  const [selected, setSelected] = useState<string | null>(null);
  const { map, answer } = usePresidentMap(props);
  const { won, boiling, total } = countryMood(map);
  const { isGameOver } = props.state;

  return (
    <section id={COUNTRY_MAP_ID} className="country-map" aria-labelledby={`${panelId}-title`}>
      <header className="country-header">
        <h2 id={`${panelId}-title`}>{t(isGameOver ? 'country.final' : 'country.title')}</h2>
        <button
          type="button"
          className="country-toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
        >
          {t(open ? 'country.hide' : 'country.show')}
        </button>
        <p>
          {t(isGameOver ? 'country.wonFinal' : 'country.won', { won, total })}{' '}
          {t('country.boiling', { count: boiling })}
        </p>
        {!isGameOver && (
          <p>
            <CountryNews map={map} answer={answer} />
          </p>
        )}
      </header>
      {open && (
        <div id={panelId}>
          <ConquestMapView
            game={map}
            selected={selected}
            onSelect={setSelected}
            commanded={NOBODY}
            provinceLabelKey="country.province"
          />
          {selected ? (
            <ProvinceFacts map={map} id={selected} />
          ) : (
            <p className="country-hint">{t('country.pick')}</p>
          )}
          <MapLegend game={map} />
          <p className="country-hint">{t('country.colors')}</p>
        </div>
      )}
    </section>
  );
}
