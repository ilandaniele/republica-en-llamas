import { useTranslation } from 'react-i18next';

export function GlobeControls({
  onZoomIn,
  onZoomOut,
  onReset,
}: {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}) {
  const { t } = useTranslation();
  const buttons = [
    { id: 'zoomIn', glyph: 'M12 5v14M5 12h14', onClick: onZoomIn },
    { id: 'zoomOut', glyph: 'M5 12h14', onClick: onZoomOut },
    {
      id: 'recentre',
      glyph: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
      onClick: onReset,
    },
  ];
  return (
    <div className="nations-controls">
      {buttons.map(({ id, glyph, onClick }) => {
        const label = t(`conquest.world.nations.${id}`);
        return (
          <button key={id} type="button" aria-label={label} title={label} onClick={onClick}>
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d={glyph} />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
