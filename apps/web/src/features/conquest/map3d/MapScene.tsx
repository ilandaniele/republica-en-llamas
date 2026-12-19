import { useMemo, useState } from 'react';
import type { Ref } from 'react';
import { Grid, OrbitControls, useCursor } from '@react-three/drei';
import { commandedProvinces } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { STRIPED_PARTY, partyColor } from '../palette.js';
import { warArrows } from '../map/warMarks.js';
import { prefersReducedMotion } from '../../../lib/reducedMotion.js';
import { HOME_TARGET, MAX_DISTANCE, MIN_DISTANCE } from './camera.js';
import { CameraRig } from './CameraRig.js';
import type { CameraRigHandle } from './CameraRig.js';
import { SELECTED_LIFT, anchor3d, provinceHeights } from './geometry.js';
import { ProvinceBlock } from './ProvinceBlock.js';
import { useMapResources } from './resources.js';
import { useTroopLabels } from './useTroopLabels.js';
import { WarArcs } from './WarArcs.js';

const TABLE = '#08121f';
const HOME_TARGET_TUPLE = HOME_TARGET.toArray();

function hasFinePointer(): boolean {
  return Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);
}

export interface MapSceneProps {
  game: ConquestState;
  selected: string | null;
  onSelect: (id: string) => void;
  rig: Ref<CameraRigHandle>;
}

export function MapScene({ game, selected, onSelect, rig }: MapSceneProps) {
  const [heights] = useState(() => provinceHeights(game));
  const [reducedMotion] = useState(prefersReducedMotion);
  const [finePointer] = useState(hasFinePointer);
  const [hovered, setHovered] = useState<string | null>(null);
  const resources = useMapResources();
  const labels = useTroopLabels(game, heights, selected, hovered);
  useCursor(hovered !== null);

  const focus = useMemo(
    () => (selected ? anchor3d(selected, heights[selected]! + SELECTED_LIFT) : null),
    [selected, heights],
  );
  const arrows = game.warMode ? warArrows(game, selected, commandedProvinces(game)) : [];

  return (
    <>
      <color attach="background" args={[TABLE]} />
      <fog attach="fog" args={[TABLE, 22, 44]} />
      <hemisphereLight args={['#e4ecff', '#0b1626', 1.1]} />
      <directionalLight position={[5, 14, 9]} intensity={1.9} />
      <Grid
        infiniteGrid
        position={[0, -0.003, 0]}
        cellSize={0.48}
        cellThickness={0.6}
        cellColor="#12233a"
        sectionSize={2.4}
        sectionThickness={1}
        sectionColor="#1c3250"
        fadeDistance={40}
        fadeStrength={1.4}
      />
      <OrbitControls
        makeDefault
        target={HOME_TARGET_TUPLE}
        enableDamping={!reducedMotion}
        dampingFactor={0.12}
        minDistance={MIN_DISTANCE}
        maxDistance={MAX_DISTANCE}
        minPolarAngle={0.15}
        maxPolarAngle={1.12}
        screenSpacePanning={false}
      />
      <CameraRig focus={focus} reducedMotion={reducedMotion} handle={rig} />
      {Object.values(game.provinces).map((province) => (
        <ProvinceBlock
          key={province.id}
          province={province}
          color={partyColor(province.governor, game)}
          striped={province.governor === STRIPED_PARTY}
          height={heights[province.id]!}
          selected={selected === province.id}
          hovered={hovered === province.id}
          own={game.player.home === province.id || province.governor === 'player'}
          warMode={game.warMode}
          showCount={labels.has(province.id)}
          reducedMotion={reducedMotion}
          resources={resources}
          onSelect={onSelect}
          onHover={finePointer ? setHovered : undefined}
        />
      ))}
      {arrows.length > 0 && (
        <WarArcs arrows={arrows} heights={heights} selected={selected} reducedMotion={reducedMotion} />
      )}
    </>
  );
}
