import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Canvas } from '@react-three/fiber';
import type { ConquestState } from '@republica/game-engine';
import { MapControls } from '../map/MapControls.js';
import { ProvincePicker } from '../map/ProvincePicker.js';
import type { MapOrders } from '../orders/useMapOrders.js';
import { HOME_POSITION } from './camera.js';
import type { CameraRigHandle } from './CameraRig.js';
import { MapScene } from './MapScene.js';
import '../map/eventHighlight.css';

const ZOOM_STEP = 0.72;

interface ConquestMap3DProps {
  game: ConquestState;
  selected: string | null;
  onSelect: (id: string) => void;
  orders: MapOrders;
}

/** Tilted 3D table of the 24 jurisdictions; renders only on demand and frees the GPU on unmount. */
export default function ConquestMap3D({ game, selected, onSelect, orders }: ConquestMap3DProps) {
  const { t } = useTranslation();
  const rig = useRef<CameraRigHandle>(null);
  const [ready, setReady] = useState(false);

  return (
    <section className="conquest-map" aria-label={t('conquest.map.label')}>
      <div className="conquest-map-3d" data-ready={ready} role="img" aria-label={t('conquest.map3d.label')}>
        <Canvas
          frameloop="demand"
          dpr={[1, 2]}
          flat
          camera={{ position: HOME_POSITION.toArray(), fov: 38, near: 0.04, far: 140 }}
          onCreated={() => setReady(true)}
        >
          <MapScene game={game} selected={selected} orders={orders} rig={rig} />
        </Canvas>
      </div>
      <MapControls
        onZoomIn={() => rig.current?.zoom(ZOOM_STEP)}
        onZoomOut={() => rig.current?.zoom(1 / ZOOM_STEP)}
        onReset={() => rig.current?.reset()}
      />
      <div className="conquest-map-footer">
        <ProvincePicker selected={selected} onSelect={onSelect} />
        <p className="conquest-map-hint">{t('conquest.map3d.hint')}</p>
      </div>
    </section>
  );
}
