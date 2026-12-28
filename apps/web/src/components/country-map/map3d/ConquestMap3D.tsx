import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Canvas } from '@react-three/fiber';
import type { ConquestMapProps } from '../map/ConquestMap.js';
import { MapControls } from '../map/MapControls.js';
import { ProvincePicker } from '../map/ProvincePicker.js';
import { FIELD_OF_VIEW, HOME_POSITION } from './camera.js';
import type { CameraRigHandle } from './CameraRig.js';
import { ContextGuard } from './ContextGuard.js';
import { MapScene } from './MapScene.js';
import { ViewCentre } from './ViewCentre.js';
import '../map/eventHighlight.css';

const ZOOM_STEP = 0.72;
/** The film curve darkens the middle tones; this opens the lens to make up for it. */
const EXPOSURE = 1.12;

/** Tilted 3D table of the 24 jurisdictions; renders only on demand and frees the GPU on unmount. */
export default function ConquestMap3D(props: ConquestMapProps) {
  const { selected, onSelect } = props;
  const { t } = useTranslation();
  const rig = useRef<CameraRigHandle>(null);
  const free = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  return (
    <section className="conquest-map" aria-label={t('conquest.map.label')}>
      <div className="conquest-map-3d" data-ready={ready} role="img" aria-label={t('conquest.map3d.label')}>
        <Canvas
          frameloop={ready ? 'demand' : 'never'}
          dpr={[1, 2]}
          shadows="percentage"
          camera={{ position: HOME_POSITION.toArray(), fov: FIELD_OF_VIEW, near: 0.8, far: 1400 }}
          gl={{ toneMappingExposure: EXPOSURE }}
        >
          <ContextGuard />
          <ViewCentre free={free} />
          <MapScene {...props} rig={rig} onReady={() => setReady(true)} />
        </Canvas>
      </div>
      <div ref={free} className="conquest-map-free" aria-hidden="true" />
      {!ready && (
        <p className="conquest-map-notice conquest-map-waiting" role="status">
          {t('conquest.map3d.loading')}
        </p>
      )}
      <MapControls
        onZoomIn={() => rig.current?.zoom(ZOOM_STEP)}
        onZoomOut={() => rig.current?.zoom(1 / ZOOM_STEP)}
        onReset={() => rig.current?.reset()}
        onWorld={() => rig.current?.showWorld()}
      />
      {!props.world && (
        <div className="conquest-map-footer">
          <ProvincePicker selected={selected} onSelect={onSelect} />
          <p className="conquest-map-hint">{t('conquest.map3d.hint')}</p>
        </div>
      )}
    </section>
  );
}
