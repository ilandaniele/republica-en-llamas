import { useTranslation } from 'react-i18next';
import type { MapPiece } from '../../../../components/country-map/world/mapWorld.js';
import { UnitIcon } from '../../../../components/country-map/world/UnitIcon.js';
import { useWorldStore } from '../worldStore.js';
import './townCard.css';

/** Whoever stands in the town, each one a tap away. */
export function TownGuests({ pieces }: { pieces: readonly MapPiece[] }) {
  const { t } = useTranslation();
  const pick = useWorldStore((s) => s.pick);
  if (!pieces.length) return null;
  return (
    <ul className="town-guests" aria-label={t('conquest.play.town.here')}>
      {pieces.map(({ id, look, name, isEnemy }) => (
        <li key={id}>
          <button type="button" className="conquest-button" onClick={() => pick(id)}>
            <UnitIcon kind={look} size={22} />
            {isEnemy ? t('conquest.play.enemy', { name }) : name}
          </button>
        </li>
      ))}
    </ul>
  );
}
