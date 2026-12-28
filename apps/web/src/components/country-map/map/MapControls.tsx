import { useTranslation } from 'react-i18next';

const GLOBE =
  'M1.5 7a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M1.5 7h11M7 1.5c-3 3.4-3 7.6 0 11M7 1.5c3 3.4 3 7.6 0 11';

export function MapControls({
  onZoomIn,
  onZoomOut,
  onReset,
  onWorld,
}: {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onWorld: () => void;
}) {
  const { t } = useTranslation();
  const buttons = [
    { label: t('conquest.map.zoomIn'), glyph: 'M7 2v10M2 7h10', onClick: onZoomIn },
    { label: t('conquest.map.zoomOut'), glyph: 'M2 7h10', onClick: onZoomOut },
    { label: t('conquest.map.reset'), glyph: 'M2 5V2h3M12 5V2H9M2 9v3h3M12 9v3H9', onClick: onReset },
    { label: t('conquest.map.world'), glyph: GLOBE, onClick: onWorld },
  ];
  return (
    <div className="conquest-map-controls">
      {buttons.map(({ label, glyph, onClick }) => (
        <button
          key={label}
          type="button"
          className="conquest-icon-button"
          onClick={onClick}
          aria-label={label}
          title={label}
        >
          <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
            <path d={glyph} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="square" />
          </svg>
        </button>
      ))}
    </div>
  );
}
