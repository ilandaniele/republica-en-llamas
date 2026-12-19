import { memo, useCallback, useEffect } from 'react';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { CAPITAL, commandedProvinces } from '@republica/game-engine';
import type { ConquestProvince, ConquestState } from '@republica/game-engine';
import { CAPITAL_INSET, CONQUEST_MAP, MAP_PROVINCES, partyFill } from '../palette.js';
import { partyName, provinceName } from '../labels.js';
import { MapDefs } from './MapDefs.js';
import { FOREIGN_PATTERN_ID, REBELS_PATTERN_ID } from './mapIds.js';
import { WarOverlay } from './WarOverlay.js';
import { useMapViewport } from './useMapViewport.js';

interface ConquestMapProps {
  game: ConquestState;
  selected: string | null;
  onSelect: (id: string) => void;
}

const FORCE_PATTERN: Partial<Record<ConquestProvince['force'], string>> = {
  rebels: REBELS_PATTERN_ID,
  foreign: FOREIGN_PATTERN_ID,
};

function useProvinceLabel(game: ConquestState) {
  const { t } = useTranslation();
  return (province: ConquestProvince) => {
    const values = {
      name: provinceName(province.id),
      party: partyName(t, province.governor, game),
      unrest: Math.round(province.unrest),
      force: t(`conquest.force.${province.force}`),
      troops: province.troops,
    };
    return t(game.warMode ? 'conquest.map.provinceWar' : 'conquest.map.province', values);
  };
}

const ProvinceShapes = memo(function ProvinceShapes({
  game,
  selected,
  onActivate,
}: {
  game: ConquestState;
  selected: string | null;
  onActivate: (id: string) => void;
}) {
  const label = useProvinceLabel(game);
  const onKeyDown = (id: string) => (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onActivate(id);
  };
  const capital = game.provinces[CAPITAL]!;
  const capitalShape = MAP_PROVINCES.get(CAPITAL)!;
  return (
    <>
      {CONQUEST_MAP.provinces.map(({ id, d }) => {
        const province = game.provinces[id]!;
        const pattern = FORCE_PATTERN[province.force];
        return (
          <g
            key={id}
            className="conquest-province"
            data-selected={selected === id}
            data-home={game.player.home === id}
          >
            <path
              d={d}
              fill={partyFill(province.governor, game)}
              role="button"
              tabIndex={0}
              aria-label={label(province)}
              aria-pressed={selected === id}
              data-province={id}
              data-party={province.governor}
              data-force={province.force}
              onClick={() => onActivate(id)}
              onKeyDown={onKeyDown(id)}
              vectorEffect="non-scaling-stroke"
            />
            {pattern && <path d={d} fill={`url(#${pattern})`} pointerEvents="none" />}
          </g>
        );
      })}
      <g className="conquest-province conquest-capital" data-selected={selected === CAPITAL}>
        <line
          x1={capitalShape.cx}
          y1={capitalShape.cy}
          x2={CAPITAL_INSET.cx}
          y2={CAPITAL_INSET.cy}
          className="conquest-capital-leader"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx={CAPITAL_INSET.cx}
          cy={CAPITAL_INSET.cy}
          r={CAPITAL_INSET.r}
          fill={partyFill(capital.governor, game)}
          onClick={() => onActivate(CAPITAL)}
          aria-hidden="true"
          data-capital-inset
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </>
  );
});

function MapControls({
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
    { label: t('conquest.map.zoomIn'), glyph: 'M7 2v10M2 7h10', onClick: onZoomIn },
    { label: t('conquest.map.zoomOut'), glyph: 'M2 7h10', onClick: onZoomOut },
    { label: t('conquest.map.reset'), glyph: 'M2 5V2h3M12 5V2H9M2 9v3h3M12 9v3H9', onClick: onReset },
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

function ProvincePicker({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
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

/** Interactive SVG map of the 24 jurisdictions with zoom, pan, keyboard selection and the war overlay. */
export function ConquestMap({ game, selected, onSelect }: ConquestMapProps) {
  const { t } = useTranslation();
  const { view, svgRef, handlers, wasGesture, zoomTo, zoomIn, zoomOut, reset } = useMapViewport(
    CONQUEST_MAP.width,
    CONQUEST_MAP.height,
  );

  useEffect(() => {
    if (selected) zoomTo(MAP_PROVINCES.get(selected)!.bbox);
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  const activate = useCallback(
    (id: string) => {
      if (!wasGesture()) onSelect(id);
    },
    [onSelect, wasGesture],
  );

  return (
    <section className="conquest-map" aria-label={t('conquest.map.label')}>
      <svg
        ref={svgRef}
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        preserveAspectRatio="xMidYMid meet"
        className="conquest-map-svg"
        {...handlers}
      >
        <MapDefs />
        <ProvinceShapes game={game} selected={selected} onActivate={activate} />
        {game.warMode && (
          <WarOverlay
            game={game}
            selected={selected}
            commanded={commandedProvinces(game)}
            k={view.w / CONQUEST_MAP.width}
          />
        )}
      </svg>
      <MapControls onZoomIn={zoomIn} onZoomOut={zoomOut} onReset={reset} />
      <div className="conquest-map-footer">
        <ProvincePicker selected={selected} onSelect={onSelect} />
        <p className="conquest-map-hint">{t('conquest.map.hint')}</p>
      </div>
    </section>
  );
}
