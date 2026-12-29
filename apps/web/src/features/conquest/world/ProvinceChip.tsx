import { useTranslation } from 'react-i18next';
import { Icon } from '../../../components/Icon.js';
import { useConquestStore } from '../conquestStore.js';
import { provinceName } from '../labels.js';
import { useWorldStore } from './worldStore.js';

/** On a phone, the way to the province touched on the map, at the edge of the map. */
export function ProvinceChip() {
  const { t } = useTranslation();
  const selected = useConquestStore((s) => s.selected);
  const open = useWorldStore((s) => s.open);
  return (
    <div className="province-chip">
      <button type="button" aria-haspopup="dialog" onClick={() => open('province')}>
        <Icon name="mapPin" />
        {selected
          ? t('conquest.play.province', { place: provinceName(selected) })
          : t('conquest.play.provinces')}
      </button>
    </div>
  );
}
