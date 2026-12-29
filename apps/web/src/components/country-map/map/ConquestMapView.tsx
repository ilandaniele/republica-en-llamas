import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ConquestMap } from './ConquestMap.js';
import type { ConquestMapProps } from './ConquestMap.js';
import { Map3DBoundary } from './Map3DBoundary.js';
import { loadMap3D, prefetchMap3D } from './loadMap3D.js';
import { LensPicker } from './LensPicker.js';
import type { MapLens } from './mapLens.js';
import { MapViewToggle } from './MapViewToggle.js';
import { loadMapViewMode, saveMapViewMode, supportsWebGL } from './mapViewMode.js';
import type { MapViewMode } from './mapViewMode.js';
import '../countryMap.css';

const ConquestMap3D = lazy(loadMap3D);

function MapNotice({ children }: { children: string }) {
  return (
    <p className="conquest-map-notice" role="status">
      {children}
    </p>
  );
}

/** 3D where the device can draw it, in its own chunk; the 2D SVG map everywhere else or by choice. */
export function ConquestMapView({
  onLens,
  ...props
}: ConquestMapProps & { onLens?: (lens: MapLens) => void }) {
  const { t } = useTranslation();
  const [can3d] = useState(supportsWebGL);
  const [mode, setMode] = useState(loadMapViewMode);
  const show3d = mode === '3d' && can3d;
  const map2d = <ConquestMap {...props} />;

  const view = useRef<HTMLDivElement>(null);
  const lastLook = useRef(props.world?.look.key);
  const look = props.world?.look.key;
  useEffect(() => {
    if (look === lastLook.current) return;
    lastLook.current = look;
    view.current?.scrollIntoView?.({ block: 'nearest' });
  }, [look]);

  const choose = (next: MapViewMode) => {
    setMode(next);
    saveMapViewMode(next);
  };

  return (
    <div ref={view} className="conquest-map-view">
      <div className="map-tools">
        <MapViewToggle
          mode={show3d ? '3d' : '2d'}
          can3d={can3d}
          onChange={choose}
          onPrefetch3d={prefetchMap3D}
        />
        {onLens && <LensPicker lens={props.lens ?? 'party'} onChange={onLens} />}
      </div>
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
            <ConquestMap3D {...props} />
          </Suspense>
        </Map3DBoundary>
      ) : (
        map2d
      )}
    </div>
  );
}
