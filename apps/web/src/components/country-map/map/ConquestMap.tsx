import { memo, useCallback, useEffect } from 'react';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { CAPITAL, cellPoint, commandedProvinces } from '@republica/game-engine';
import type { ConquestProvince, ConquestState } from '@republica/game-engine';
import { FAR_ZOOM, useAtlas } from '../atlas/atlas.js';
import { FlatAtlas } from '../atlas/FlatAtlas.js';
import { FlatNations } from '../atlas/FlatNations.js';
import { CONQUEST_MAP, MAP_PROVINCES, needsCapitalInset, partyFill } from '../palette.js';
import { lensStep } from './mapLens.js';
import type { MapLens } from './mapLens.js';
import { partyName, provinceName } from '../labels.js';
import { CapitalInset } from './CapitalInset.js';
import { EventHighlight } from './EventHighlight.js';
import { spotlightBox, useEventSpotlight } from './eventSpotlight.js';
import { MapControls } from './MapControls.js';
import { MapDefs } from './MapDefs.js';
import { selectionOnly } from '../orders/selectionOnly.js';
import { TargetOutlines } from '../orders/TargetOutlines.js';
import type { MapOrders } from '../orders/mapOrders.js';
import { FlatWorld } from '../world/FlatWorld.js';
import type { MapWorld } from '../world/mapWorld.js';
import { useFlatTaps } from '../world/useFlatTaps.js';
import { MapCities } from './MapCities.js';
import { MapBasemap, MapRelief } from './MapTerrain.js';
import { FOREIGN_PATTERN_ID, REBELS_PATTERN_ID } from './mapIds.js';
import { ProvincePicker } from './ProvincePicker.js';
import { WarOverlay } from './WarOverlay.js';
import { useMapViewport } from './useMapViewport.js';
import { useTerrainImages } from './terrainImages.js';
import './eventHighlight.css';

/** What both map views need; the online game adds who commands which army. */
export interface ConquestMapProps {
  game: ConquestState;
  selected: string | null;
  onSelect: (id: string) => void;
  /** Provinces whose troops you move; defaults to the solo rules. */
  commanded?: readonly string[] | undefined;
  /** Online war: province id to the colour of the player whose army holds it. */
  armyColors?: Readonly<Record<string, string>> | undefined;
  /** Picking troops and their destination on the map; without it, picking only selects provinces. */
  orders?: MapOrders | undefined;
  /** The living world, with its own people, armies and orders. */
  world?: MapWorld | undefined;
  /** What the colours tell; who governs each province by default. */
  lens?: MapLens | undefined;
  /** How a province is read out while nobody is at war. */
  provinceLabelKey?: string | undefined;
}

const FORCE_PATTERN: Partial<Record<ConquestProvince['force'], string>> = {
  rebels: REBELS_PATTERN_ID,
  foreign: FOREIGN_PATTERN_ID,
};

/** Map units shown on each side of what the living world looks at. */
const LOOK_ROOM = 60;

/** Box around the origin of an order and everywhere it can go. */
function orderBox(from: string, targets: MapOrders['targets']): [number, number, number, number] {
  const boxes = [from, ...targets.keys()].map((id) => MAP_PROVINCES.get(id)!.bbox);
  const left = Math.min(...boxes.map(([x]) => x));
  const top = Math.min(...boxes.map(([, y]) => y));
  const right = Math.max(...boxes.map(([x, , width]) => x + width));
  const bottom = Math.max(...boxes.map(([, y, , height]) => y + height));
  return [left, top, right - left, bottom - top];
}

function useProvinceLabel(
  game: ConquestState,
  order: MapOrders['order'],
  targets: MapOrders['targets'],
  labelKey: string,
) {
  const { t } = useTranslation();
  return (province: ConquestProvince) => {
    const target = targets.get(province.id);
    const name = provinceName(province.id);
    if (order && target) {
      const key = target === 'attack' ? 'conquest.orders.attackTo' : 'conquest.orders.moveTo';
      return t(key, { amount: order.amount, province: name });
    }
    const values = {
      name,
      party: partyName(t, province.governor, game),
      unrest: Math.round(province.unrest),
      force: t(`conquest.force.${province.force}`),
      troops: province.troops,
    };
    return t(game.warMode ? 'conquest.map.provinceWar' : labelKey, values);
  };
}

const ProvinceShapes = memo(function ProvinceShapes({
  game,
  selected,
  order,
  targets,
  labelKey,
  onActivate,
  takesClicks,
  lens,
}: {
  lens: MapLens;
  game: ConquestState;
  selected: string | null;
  labelKey: string;
  order: MapOrders['order'];
  targets: MapOrders['targets'];
  onActivate: (id: string) => void;
  /** Clicks are only for provinces when nothing else on the map takes them. */
  takesClicks: boolean;
}) {
  const { t } = useTranslation();
  const label = useProvinceLabel(game, order, targets, labelKey);
  const onKeyDown = (id: string) => (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onActivate(id);
  };
  return (
    <>
      {CONQUEST_MAP.provinces.map(({ id, d }) => {
        const province = game.provinces[id]!;
        const pattern = FORCE_PATTERN[province.force];
        const step = lens === 'party' ? null : lensStep(lens, game, province);
        return (
          <g
            key={id}
            className="conquest-province"
            data-selected={selected === id}
            data-home={game.player.home === id}
          >
            <path
              d={d}
              fill={step ? step.color : partyFill(province.governor, game)}
              role="button"
              tabIndex={0}
              aria-label={step ? `${label(province)}. ${t(step.name)}` : label(province)}
              aria-pressed={selected === id}
              data-province={id}
              data-party={province.governor}
              data-force={province.force}
              onClick={takesClicks ? () => onActivate(id) : undefined}
              onKeyDown={onKeyDown(id)}
              vectorEffect="non-scaling-stroke"
            />
            {pattern && <path d={d} fill={`url(#${pattern})`} pointerEvents="none" />}
          </g>
        );
      })}
    </>
  );
});

/** Home and selection outlines stay crisp above the relief shading. */
function ProvinceHighlights({ home, selected }: { home: string; selected: string | null }) {
  return (
    <g pointerEvents="none" aria-hidden="true">
      <path d={MAP_PROVINCES.get(home)!.d} className="conquest-highlight" vectorEffect="non-scaling-stroke" />
      {selected && (
        <path
          d={MAP_PROVINCES.get(selected)!.d}
          className="conquest-highlight"
          data-selected="true"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </g>
  );
}

/** Interactive SVG map of the 24 jurisdictions with zoom, pan, keyboard selection and the war overlay. */
export function ConquestMap({
  game,
  selected,
  onSelect,
  commanded = commandedProvinces(game),
  armyColors,
  orders = selectionOnly(onSelect),
  world,
  lens = 'party',
  provinceLabelKey = 'conquest.map.province',
}: ConquestMapProps) {
  const { t } = useTranslation();
  const viewport = useMapViewport(CONQUEST_MAP.width, CONQUEST_MAP.height);
  const { view, svgRef, handlers, wasGesture, zoomTo, visit, leave } = viewport;
  const { order, targets, onProvince, onTroops } = orders;
  const origin = order?.from;
  const spotlight = useEventSpotlight(game);
  const eventProvince = spotlight?.leaving ? undefined : spotlight?.province;
  const terrain = useTerrainImages();
  const k = view.w / CONQUEST_MAP.width;
  const isFar = k > FAR_ZOOM;
  const atlas = useAtlas();

  useEffect(() => {
    if (selected) zoomTo(MAP_PROVINCES.get(selected)!.bbox);
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (eventProvince) visit(spotlightBox(eventProvince));
    else leave();
  }, [eventProvince]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (origin) visit(orderBox(origin, targets));
    else leave();
  }, [origin]); // eslint-disable-line react-hooks/exhaustive-deps

  const look = world?.look;
  const seen = world?.cardCell ?? look?.cell;
  useEffect(() => {
    if (seen === undefined) return;
    const [x, y] = cellPoint(seen);
    zoomTo([x - LOOK_ROOM, y - LOOK_ROOM, LOOK_ROOM * 2, LOOK_ROOM * 2]);
  }, [seen, look?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  const worldTaps = useFlatTaps(world, svgRef, wasGesture, atlas, isFar);

  const activate = useCallback(
    (id: string) => {
      if (!wasGesture()) onProvince(id);
    },
    [onProvince, wasGesture],
  );
  const activateTroops = (id: string) => {
    if (!wasGesture()) onTroops(id);
  };

  return (
    <section className="conquest-map" aria-label={t('conquest.map.label')}>
      <svg
        ref={svgRef}
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        preserveAspectRatio="xMidYMid meet"
        className="conquest-map-svg"
        {...handlers}
        {...worldTaps}
      >
        <MapDefs />
        <MapBasemap images={terrain}>{atlas && <FlatAtlas atlas={atlas} />}</MapBasemap>
        <ProvinceShapes
          game={game}
          selected={selected}
          order={order}
          targets={targets}
          labelKey={provinceLabelKey}
          onActivate={activate}
          takesClicks={!world}
          lens={lens}
        />
        <MapRelief images={terrain} k={k} isClose={!isFar} />
        <ProvinceHighlights home={game.player.home} selected={selected} />
        {!isFar && needsCapitalInset(k) && (
          <CapitalInset
            game={game}
            k={k}
            isSelected={selected === CAPITAL}
            onActivate={world ? undefined : activate}
          />
        )}
        <TargetOutlines targets={targets} k={k} />
        {!isFar && <MapCities k={k} ruins={world?.ruins} />}
        {world && !isFar && <FlatWorld world={world} k={k} />}
        {world && atlas && isFar && (
          <FlatNations atlas={atlas} nations={world.nations} unit={viewport.unitsPerPixel} />
        )}
        {!world && (
          <WarOverlay
            game={game}
            orderable={orders.orderable}
            onTroops={activateTroops}
            selected={order ? null : selected}
            commanded={commanded}
            k={k}
            {...(armyColors && { armyColors })}
          />
        )}
        {spotlight && <EventHighlight spotlight={spotlight} k={k} />}
      </svg>
      <MapControls
        onZoomIn={viewport.zoomIn}
        onZoomOut={viewport.zoomOut}
        onReset={viewport.reset}
        onWorld={viewport.showWorld}
      />
      {!world && (
        <div className="conquest-map-footer">
          <ProvincePicker selected={selected} onSelect={onSelect} />
          <p className="conquest-map-hint">{t('conquest.map.hint')}</p>
        </div>
      )}
    </section>
  );
}
