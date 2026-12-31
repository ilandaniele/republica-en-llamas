import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import type { Ref } from 'react';
import { OrbitControls, useCursor } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { MOUSE, TOUCH } from 'three';
import { isStriped, partyColor } from '../palette.js';
import { lensStep } from '../map/mapLens.js';
import type { ConquestMapProps } from '../map/ConquestMap.js';
import { warArrows } from '../map/warMarks.js';
import { selectionOnly } from '../orders/selectionOnly.js';
import { useEventSpotlight } from '../map/eventSpotlight.js';
import type { EventSpotlight } from '../map/eventSpotlight.js';
import { prefersReducedMotion } from '../../../lib/reducedMotion.js';
import { HOME_TARGET, MAX_TILT, MIN_DISTANCE, MIN_TILT, farthestFor } from './camera.js';
import { useAtlas } from '../atlas/atlas.js';
import { AtlasLand } from './atlas/AtlasLand.js';
import { AtlasNames } from './atlas/AtlasNames.js';
import { useFarView } from './atlas/useFarView.js';
import { CameraRig } from './CameraRig.js';
import type { CameraRigHandle } from './CameraRig.js';
import { anchor3d, provinceHeights, provinceSizes } from './anchors.js';
import { countryMarks } from './countryMarks.js';
import { Forests } from './Forests.js';
import { paintGroundMarks } from './groundMarks.js';
import { Harbors } from './Harbors.js';
import { Landmarks } from './Landmarks.js';
import { Landscape } from './Landscape.js';
import { OrderTargets } from './OrderTargets.js';
import { PlaceLabels } from './PlaceLabels.js';
import { ProvinceBlock } from './ProvinceBlock.js';
import { NeighbourNames } from './Cities.js';
import { Daylight } from './Daylight.js';
import { Roads } from './Roads.js';
import { Buildings } from './Buildings.js';
import { coverWithFrost, showLens, loadSatellite, showGroundMarks } from './relief.js';
import { FirstFrame } from './graphics/FirstFrame.js';
import { useMapResources } from './resources.js';
import { Sea } from './Sea.js';
import { ashen, razedIn } from './aftermath.js';
import { useMapTaps } from './useMapTaps.js';
import { useTroopLabels } from './useTroopLabels.js';
import { WarArcs } from './WarArcs.js';
import { Battlefield } from './Battlefield.js';
import { hasFinePointer } from './pointer.js';
import { initialQuality, rememberQuality } from './graphics/quality.js';
import { QualityGuard } from './graphics/QualityGuard.js';
import { SkyDome } from './graphics/SkyDome.js';
import { Grass } from './graphics/Grass.js';
import { Heavens } from './graphics/Heavens.js';
import { LightScreen } from './graphics/LightScreen.js';
import { SkyClock } from './graphics/SkyClock.js';
import { EventBeacon } from './EventBeacon.js';
import { cellSpot } from './world/cells.js';
import { useWorldTaps } from './world/useWorldTaps.js';
import { WorldLayer } from './world/WorldLayer.js';

const ScreenEffects = lazy(() => import('./graphics/ScreenEffects.js'));

const HOME_TARGET_TUPLE = HOME_TARGET.toArray();
/** Dragging moves the map, like a paper one; the right button or two fingers turn it. */
const MOUSE_BUTTONS = { LEFT: MOUSE.PAN, MIDDLE: MOUSE.ROTATE, RIGHT: MOUSE.ROTATE };
const FINGERS = { ONE: TOUCH.PAN, TWO: TOUCH.DOLLY_ROTATE };
const NO_TROOPS: ReadonlySet<string> = new Set();
/** Close enough to tell one unit from another. */
const WORLD_DISTANCE = 3.4;
const CARD_BEACON: EventSpotlight = { province: '', tone: 'pending', changes: {} };

interface MapSceneProps extends ConquestMapProps {
  rig: Ref<CameraRigHandle>;
  /** The map is on the screen. */
  onReady: () => void;
}

export function MapScene({
  game,
  selected,
  onSelect,
  commanded,
  armyColors,
  orders = selectionOnly(onSelect),
  world,
  lens = 'party',
  rig,
  onReady,
}: MapSceneProps) {
  const [heights] = useState(() => provinceHeights(game));
  const [reducedMotion] = useState(prefersReducedMotion);
  const gl = useThree((state) => state.gl);
  const [finePointer] = useState(hasFinePointer);
  const [quality, setQuality] = useState(() => initialQuality(gl));
  const lightenUp = () => {
    rememberQuality('light');
    setQuality('light');
  };
  const [hovered, setHovered] = useState<string | null>(null);
  const resources = useMapResources();
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => loadSatellite(resources.relief, invalidate), [resources, invalidate]);
  const [sizes] = useState(() => provinceSizes(game));
  const [marks] = useState(() => paintGroundMarks(countryMarks(sizes)));
  useEffect(() => {
    showGroundMarks(resources.relief, marks);
    invalidate();
  }, [resources, marks, invalidate]);
  useEffect(() => {
    coverWithFrost(resources.relief, world?.winter ?? 0);
    invalidate();
  }, [resources, world?.winter, invalidate]);
  useEffect(() => {
    showLens(resources.relief, lens !== 'party');
    invalidate();
  }, [resources, lens, invalidate]);
  const { orderable, targets, order } = orders;
  const yours = useMemo(() => (commanded ? new Set(commanded) : orderable), [commanded, orderable]);
  const withTroops = useMemo(() => {
    if (world) return NO_TROOPS;
    return game.warMode ? new Set(Object.keys(game.provinces)) : orderable;
  }, [game, orderable, world]);
  const labels = useTroopLabels(game, withTroops, yours, heights, selected, hovered);
  const atlas = useAtlas();
  const isFar = useFarView();
  const farthest = useThree(({ size }) => farthestFor(size.width / size.height));
  const onWorldTap = useWorldTaps(world, atlas, isFar, sizes);
  const onProvinceTap = useMapTaps({ game, shown: withTroops, counted: labels, heights, orders });
  useCursor(hovered !== null);

  const focus = useMemo(
    () => (selected ? anchor3d(selected, heights[selected]!) : null),
    [selected, heights],
  );
  const look = world?.look;
  const winter = world?.winter ?? 0;
  const razed = useMemo(() => razedIn(world?.ruins), [world?.ruins]);
  const cardCell = world?.cardCell ?? null;
  const spotlight = useEventSpotlight(game);
  const eventProvince = spotlight?.leaving ? undefined : spotlight?.province;
  const visited = order?.from ?? eventProvince;
  const visit = useMemo(() => {
    if (cardCell !== null) return cellSpot(cardCell);
    return visited ? anchor3d(visited, heights[visited]!) : null;
  }, [cardCell, visited, heights]);
  const arrows = game.warMode && !world ? warArrows(game, order ? null : selected, [...yours]) : [];

  return (
    <PlaceLabels>
      <Daylight winter={winter} shadows={quality === 'high'} />
      <Heavens />
      {quality === 'high' ? (
        <Suspense fallback={null}>
          <ScreenEffects />
          <SkyDome />
          <QualityGuard onSlow={lightenUp} />
          <FirstFrame throughEffects onReady={onReady} />
        </Suspense>
      ) : (
        <>
          <LightScreen />
          <FirstFrame onReady={onReady} />
        </>
      )}
      {!reducedMotion && <SkyClock />}
      <Landscape relief={resources.relief} />
      <Buildings sizes={sizes} razed={razed} />
      <NeighbourNames />
      <Forests marks={marks} />
      {quality === 'high' && <Grass relief={resources.relief} marks={marks} />}
      <Roads />
      <Harbors reducedMotion={reducedMotion} />
      <Landmarks reducedMotion={reducedMotion} />
      <OrbitControls
        makeDefault
        target={HOME_TARGET_TUPLE}
        enableDamping={!reducedMotion}
        dampingFactor={0.12}
        minDistance={MIN_DISTANCE}
        maxDistance={farthest}
        zoomToCursor
        minPolarAngle={MIN_TILT}
        maxPolarAngle={MAX_TILT}
        screenSpacePanning={false}
        mouseButtons={MOUSE_BUTTONS}
        touches={FINGERS}
      />
      <CameraRig
        focus={look ? cellSpot(look.cell) : focus}
        visit={visit}
        escorted={look?.follow}
        {...(look && { focusKey: look.key, focusDistance: WORLD_DISTANCE, visitDistance: WORLD_DISTANCE })}
        reducedMotion={reducedMotion}
        handle={rig}
      />
      <group
        onClick={onWorldTap ?? onProvinceTap}
        {...(onWorldTap && { onContextMenu: (event) => onWorldTap(event, true) })}
      >
        {atlas && <AtlasLand atlas={atlas} nations={world?.nations} />}
        <Sea relief={resources.relief} quality={quality} />
        {Object.values(game.provinces).map((province) => (
          <ProvinceBlock
            key={province.id}
            province={province}
            color={
              lens === 'party'
                ? ashen(partyColor(province.governor, game), world?.fallout[province.id])
                : lensStep(lens, game, province).color
            }
            razed={razed}
            striped={lens === 'party' && isStriped(province.governor, game)}
            height={heights[province.id]!}
            selected={selected === province.id}
            hovered={hovered === province.id}
            spotlight={spotlight?.province === province.id ? spotlight : null}
            own={game.player.home === province.id || province.governor === 'player'}
            size={sizes[province.id]!}
            armyColor={armyColors?.[province.id]}
            showTroops={withTroops.has(province.id)}
            showCount={labels.has(province.id)}
            reducedMotion={reducedMotion}
            resources={resources}
            onHover={finePointer ? setHovered : undefined}
          />
        ))}
      </group>
      {world && isFar && <AtlasNames nations={world.nations} />}
      {world && !isFar && (
        <WorldLayer world={world} sizes={sizes} relief={resources.relief} reducedMotion={reducedMotion} />
      )}
      {cardCell !== null && (
        <EventBeacon spotlight={CARD_BEACON} position={cellSpot(cardCell)} reducedMotion={reducedMotion} />
      )}
      <OrderTargets targets={targets} heights={heights} />
      {arrows.length > 0 && (
        <>
          <WarArcs arrows={arrows} reducedMotion={reducedMotion} />
          {arrows
            .filter((arrow) => arrow.kind !== 'move')
            .map((arrow) => (
              <Battlefield
                key={arrow.key}
                from={arrow.from}
                to={arrow.to}
                won={arrow.kind === 'won'}
                reducedMotion={reducedMotion}
              />
            ))}
        </>
      )}
    </PlaceLabels>
  );
}
