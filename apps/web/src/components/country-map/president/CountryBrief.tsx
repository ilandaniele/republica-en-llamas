import { useTranslation } from 'react-i18next';
import { CountryNews } from './CountryNews.js';
import { COUNTRY_MAP_ID } from './countryMapId.js';
import { usePresidentMap } from './usePresidentMap.js';
import type { PresidentMapProps } from './usePresidentMap.js';
import './presidentCountry.css';

/** One line over the card, on screens where the map does not fit beside it, that leads down to the map. */
export default function CountryBrief(props: PresidentMapProps) {
  const { t } = useTranslation();
  return (
    <a className="country-brief" href={`#${COUNTRY_MAP_ID}`}>
      <CountryNews {...usePresidentMap(props)} />
      <span className="country-brief-link">{t('country.show')}</span>
    </a>
  );
}
