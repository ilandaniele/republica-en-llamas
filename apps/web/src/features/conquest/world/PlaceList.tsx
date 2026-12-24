import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../components/Icon.js';
import './placeList.css';

export interface PlaceEntry {
  cell: number;
  name: string;
  detail?: string;
  /** What it is, over the days it takes to get there. */
  kind?: ReactNode;
  /** How long the way there takes, when it is worth telling. */
  turns?: number;
}

/** Places somebody could head for, each with the time it takes. */
export function PlaceList({ places, onPick }: { places: PlaceEntry[]; onPick: (cell: number) => void }) {
  const { t } = useTranslation();
  return (
    <ul className="place-list">
      {places.map(({ cell, name, detail, kind, turns }) => (
        <li key={`${cell}-${name}`}>
          <button type="button" onClick={() => onPick(cell)}>
            <span>
              <strong>{name}</strong>
              {detail && <span>{detail}</span>}
            </span>
            <span className="place-time">
              {kind}
              {turns !== undefined && <span>{t('conquest.world.ui.turns', { count: turns })}</span>}
            </span>
            <Icon name="chevronRight" />
          </button>
        </li>
      ))}
    </ul>
  );
}
