import { useTranslation } from 'react-i18next';
import { CONQUEST_MAP } from '../palette.js';
import { provinceName } from '../labels.js';

/** Keyboard and screen-reader path to every province, shared by the 2D and 3D maps. */
export function ProvincePicker({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const { t } = useTranslation();
  const options = [...CONQUEST_MAP.provinces].sort((a, b) =>
    provinceName(a.id).localeCompare(provinceName(b.id)),
  );
  return (
    <label className="conquest-picker">
      <span className="sr-only">{t('conquest.map.select')}</span>
      <select value={selected ?? ''} onChange={(event) => onSelect(event.target.value)}>
        <option value="" disabled>
          {t('conquest.map.select')}
        </option>
        {options.map(({ id }) => (
          <option key={id} value={id}>
            {provinceName(id)}
          </option>
        ))}
      </select>
    </label>
  );
}
