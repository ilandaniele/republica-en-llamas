import { useTranslation } from 'react-i18next';
import { MAP_LENSES } from './mapLens.js';
import type { MapLens } from './mapLens.js';

/** Chooses what the colours of the map tell. */
export function LensPicker({ lens, onChange }: { lens: MapLens; onChange: (lens: MapLens) => void }) {
  const { t } = useTranslation();
  return (
    <label className="map-lens">
      <span>{t('conquest.map.lens.label')}</span>
      <select value={lens} onChange={({ target }) => onChange(target.value as MapLens)}>
        {MAP_LENSES.map((id) => (
          <option key={id} value={id}>
            {t(`conquest.map.lens.${id}`)}
          </option>
        ))}
      </select>
    </label>
  );
}
