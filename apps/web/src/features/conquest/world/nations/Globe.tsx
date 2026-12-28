import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Canvas } from '@react-three/fiber';
import { ContextGuard } from '../../../../components/country-map/map3d/ContextGuard.js';
import { GlobeControls } from './GlobeControls.js';
import { GlobeScene } from './GlobeScene.js';
import type { GlobeSceneProps } from './GlobeScene.js';
import { HOME_DISTANCE, HOME_VIEW, toSphere } from './globeMath.js';
import type { GlobeRigHandle } from './GlobeRig.js';
import { NationMark } from './NationMark.js';
import { MARKS } from '../../../../components/country-map/atlas/nationMarks.js';

const ZOOM_STEP = 0.78;

/** The Earth with a pin on every country; it draws only when something moves and frees the GPU on unmount. */
export default function Globe(props: GlobeSceneProps) {
  const { standings, selected } = props;
  const { t } = useTranslation();
  const rig = useRef<GlobeRigHandle>(null);
  const [isReady, setIsReady] = useState(false);
  const onReady = useCallback(() => setIsReady(true), []);
  const [eye] = useState(() =>
    toSphere(standings.find(({ id }) => id === selected) ?? HOME_VIEW, HOME_DISTANCE).toArray(),
  );
  return (
    <>
      <div
        className="nations-canvas"
        data-ready={isReady}
        role="img"
        aria-label={t('conquest.world.nations.globe')}
      >
        <Canvas frameloop="demand" dpr={[1, 2]} flat camera={{ position: eye, near: 0.1, far: 12 }}>
          <ContextGuard />
          <GlobeScene {...props} rig={rig} onReady={onReady} />
        </Canvas>
      </div>
      <GlobeControls
        onZoomIn={() => rig.current?.zoom(ZOOM_STEP)}
        onZoomOut={() => rig.current?.zoom(1 / ZOOM_STEP)}
        onReset={() => rig.current?.reset()}
      />
      <ul className="nations-legend">
        {MARKS.map((mark) => (
          <li key={mark}>
            <NationMark kind={mark} />
            {t(`conquest.world.nations.mark.${mark}`)}
          </li>
        ))}
      </ul>
    </>
  );
}
