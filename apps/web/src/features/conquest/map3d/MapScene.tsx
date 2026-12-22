import { useEffect, useMemo, useState } from 'react';
import type { Ref } from 'react';
import { OrbitControls, useCursor } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { isStriped, partyColor } from '../palette.js';
import type { ConquestMapProps } from '../map/ConquestMap.js';
import { warArrows } from '../map/warMarks.js';
import { selectionOnly } from '../orders/selectionOnly.js';
import { useEventSpotlight } from '../map/eventSpotlight.js';
import { prefersReducedMotion } from '../../../lib/reducedMotion.js';
import { HOME_TARGET, MAX_DISTANCE, MIN_DISTANCE } from './camera.js';
import { CameraRig } from './CameraRig.js';
import type { CameraRigHandle } from './CameraRig.js';
import { anchor3d, provinceHeights, provinceSizes } from './anchors.js';
import { SELECTED_LIFT } from './geometry.js';
import { countryMarks } from './countryMarks.js';
import { Forests } from './Forests.js';
import { paintGroundMarks } from './groundMarks.js';
import { Harbors } from './Harbors.js';
import { Landmarks } from './Landmarks.js';
import { Landscape } from './Landscape.js';
import { OrderTargets } from './OrderTargets.js';
import { PlaceLabels } from './PlaceLabels.js';
import { ProvinceBlock } from './ProvinceBlock.js';
import { Cities } from './Cities.js';
import { Roads } from './Roads.js';
import { Traffic } from './Traffic.js';
import { loadSatellite, showGroundMarks } from './relief.js';
import { useMapResources } from './resources.js';
import { SEA_DEEP, Sea } from './Sea.js';
import { useMapTaps } from './useMapTaps.js';
import { useTroopLabels } from './useTroopLabels.js';
import { WarArcs } from './WarArcs.js';
import { Battlefield } from './Battlefield.js';

const HOME_TARGET_TUPLE = HOME_TARGET.toArray();

function hasFinePointer(): boolean {
  return Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);
}

interface MapSceneProps extends ConquestMapProps {
  rig: Ref<CameraRigHandle>;
}

export function MapScene({
  game,
  selected,
  onSelect,
  commanded,
  armyColors,
  orders = selectionOnly(onSelect),
  rig,
}: MapSceneProps) {
  const [heights] = useState(() => provinceHeights(game));
  const [reducedMotion] = useState(prefersReducedMotion);
  const [finePointer] = useState(hasFinePointer);
  const [hovered, setHovered] = useState<string | null>(null);
  const resources = useMapResources();
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => loadSatellite(resources.relief, invalidate), [resources, invalidate]);
  const [sizes] = useState(() => provinceSizes(game));
  useEffect(() => {
    showGroundMarks(resources.relief, paintGroundMarks(countryMarks(sizes)));
    invalidate();
  }, [resources, sizes, invalidate]);
  const { orderable, targets, order } = orders;
  const yours = useMemo(() => (commanded ? new Set(commanded) : orderable), [commanded, orderable]);
  const withTroops = useMemo(
    () => (game.warMode ? new Set(Object.keys(game.provinces)) : orderable),
    [game, orderable],
  );
  const labels = useTroopLabels(game, withTroops, yours, heights, selected, hovered);
  const onTap = useMapTaps({ game, shown: withTroops, counted: labels, heights, selected, orders });
  useCursor(hovered !== null);

  const focus = useMemo(
    () => (selected ? anchor3d(selected, heights[selected]! + SELECTED_LIFT) : null),
    [selected, heights],
  );
  const spotlight = useEventSpotlight(game);
  const eventProvince = spotlight?.leaving ? undefined : spotlight?.province;
  const visited = order?.from ?? eventProvince;
  const visit = useMemo(() => (visited ? anchor3d(visited, heights[visited]!) : null), [visited, heights]);
  const arrows = game.warMode ? warArrows(game, order ? null : selected, [...yours]) : [];

  return (
    <PlaceLabels>
      <color attach="background" args={[SEA_DEEP]} />
      <fog attach="fog" args={[SEA_DEEP, 34, 90]} />
      <hemisphereLight args={['#dce6f5', '#1b2433', 0.95]} />
      <directionalLight position={[-7, 11, -6]} intensity={2.3} color="#fff0db" />
      {/* The sun stands in the north, so the walls the player looks at need the light of the open sky. */}
      <directionalLight position={[5, 4, 10]} intensity={0.9} color="#cfe0f5" />
      <Landscape relief={resources.relief} />
      <Cities />
      <Forests />
      <Roads />
      <Traffic />
      <Harbors reducedMotion={reducedMotion} />
      <Landmarks reducedMotion={reducedMotion} />
      <OrbitControls
        makeDefault
        target={HOME_TARGET_TUPLE}
        enableDamping={!reducedMotion}
        dampingFactor={0.12}
        minDistance={MIN_DISTANCE}
        maxDistance={MAX_DISTANCE}
        zoomToCursor
        minPolarAngle={0.15}
        maxPolarAngle={1.12}
        screenSpacePanning={false}
      />
      <CameraRig focus={focus} visit={visit} reducedMotion={reducedMotion} handle={rig} />
      <group onClick={onTap}>
        <Sea relief={resources.relief} reducedMotion={reducedMotion} />
        {Object.values(game.provinces).map((province) => (
          <ProvinceBlock
            key={province.id}
            province={province}
            color={partyColor(province.governor, game)}
            striped={isStriped(province.governor, game)}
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
      <OrderTargets targets={targets} heights={heights} />
      {arrows.length > 0 && (
        <>
          <WarArcs arrows={arrows} selected={selected} reducedMotion={reducedMotion} />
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
