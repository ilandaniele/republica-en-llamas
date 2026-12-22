import { useTranslation } from 'react-i18next';
import type { MapViewMode } from './mapViewMode.js';

const MODES: readonly MapViewMode[] = ['2d', '3d'];

export function MapViewToggle({
  mode,
  can3d,
  onChange,
  onPrefetch3d,
}: {
  mode: MapViewMode;
  can3d: boolean;
  onChange: (mode: MapViewMode) => void;
  onPrefetch3d: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="conquest-view-toggle" role="group" aria-label={t('conquest.map.view')}>
      {MODES.map((option) => {
        const unavailable = option === '3d' && !can3d;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={mode === option}
            disabled={unavailable}
            title={unavailable ? t('conquest.map.no3d') : undefined}
            onClick={() => onChange(option)}
            onPointerEnter={option === '3d' ? onPrefetch3d : undefined}
            onFocus={option === '3d' ? onPrefetch3d : undefined}
          >
            {t(`conquest.map.view${option}`)}
          </button>
        );
      })}
    </div>
  );
}
