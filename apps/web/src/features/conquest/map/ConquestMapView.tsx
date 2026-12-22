import { Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { useMapOrders } from '../orders/useMapOrders.js';
import { ConquestMap } from './ConquestMap.js';
import { Map3DBoundary } from './Map3DBoundary.js';
import { MapViewToggle } from './MapViewToggle.js';
import { loadMapViewMode, saveMapViewMode, supportsWebGL } from './mapViewMode.js';
import type { MapViewMode } from './mapViewMode.js';

const loadMap3D = () => import('../map3d/ConquestMap3D.js');
const ConquestMap3D = lazy(loadMap3D);

interface ConquestMapViewProps {
  game: ConquestState;
  selected: string | null;
  onSelect: (id: string) => void;
}

function MapNotice({ children }: { children: string }) {
  return (
    <p className="conquest-map-notice" role="status">
      {children}
    </p>
  );
}

/** 2D SVG map by default; the 3D view is a separate chunk loaded only when the player picks it. */
export function ConquestMapView({ game, selected, onSelect }: ConquestMapViewProps) {
  const { t } = useTranslation();
  const [can3d] = useState(supportsWebGL);
  const [mode, setMode] = useState(loadMapViewMode);
  const orders = useMapOrders(game, onSelect);
  const show3d = mode === '3d' && can3d;
  const map2d = <ConquestMap game={game} selected={selected} onSelect={onSelect} orders={orders} />;

  const choose = (next: MapViewMode) => {
    setMode(next);
    saveMapViewMode(next);
  };

  return (
    <div className="conquest-map-view">
      <MapViewToggle
        mode={show3d ? '3d' : '2d'}
        can3d={can3d}
        onChange={choose}
        onPrefetch3d={() => void loadMap3D().catch(() => undefined)}
      />
      {show3d ? (
        <Map3DBoundary
          fallback={
            <>
              {map2d}
              <MapNotice>{t('conquest.map3d.failed')}</MapNotice>
            </>
          }
        >
          <Suspense
            fallback={
              <div className="conquest-map conquest-map-loading">
                <MapNotice>{t('conquest.map3d.loading')}</MapNotice>
              </div>
            }
          >
            <ConquestMap3D game={game} selected={selected} onSelect={onSelect} orders={orders} />
          </Suspense>
        </Map3DBoundary>
      ) : (
        map2d
      )}
    </div>
  );
}
