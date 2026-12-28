import { useTranslation } from 'react-i18next';
import { CAPITAL_INSET, MAP_PROVINCES, anchorOf } from '../palette.js';
import { effectChips } from '../labels.js';
import { spotlightStyle } from './eventSpotlight.js';
import type { EventSpotlight } from './eventSpotlight.js';

const RING_RADIUS = CAPITAL_INSET.r + 3;
const MARK_SCALE = 1.4;
const LINE_HEIGHT = 20;
const LINE_PADDING = 14;
const CHARACTER_WIDTH = 7.6;

/** Outlines the province of the current card with a pulsing marker; once answered, floats what changed. */
export function EventHighlight({ spotlight, k }: { spotlight: EventSpotlight; k: number }) {
  const { t } = useTranslation();
  const { province, tone, changes, leaving } = spotlight;
  const { cx, cy } = anchorOf(province, k);
  const lines = tone === 'pending' ? ['!'] : effectChips(t, changes);
  return (
    <g
      key={`${province}-${tone}`}
      className="conquest-event-highlight"
      style={spotlightStyle(tone)}
      data-tone={tone}
      data-leaving={leaving}
      data-event-province={province}
      pointerEvents="none"
      aria-hidden="true"
    >
      <path d={MAP_PROVINCES.get(province)!.d} vectorEffect="non-scaling-stroke" />
      <g transform={`translate(${cx} ${cy}) scale(${k * MARK_SCALE})`}>
        <circle r={RING_RADIUS} />
        <g className="conquest-event-mark">
          {lines.map((line, index) => {
            const width = line.length * CHARACTER_WIDTH + LINE_PADDING;
            return (
              <g key={line} transform={`translate(0 ${-RING_RADIUS - LINE_HEIGHT * (index + 0.75)})`}>
                <rect x={-width / 2} y={-LINE_HEIGHT / 2} width={width} height={LINE_HEIGHT} />
                <text>{line}</text>
              </g>
            );
          })}
        </g>
      </g>
    </g>
  );
}
