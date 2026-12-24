import { Suspense, lazy, useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ConquestState } from '@republica/game-engine';
import { Map3DBoundary } from '../../../../components/country-map/map/Map3DBoundary.js';
import { supportsWebGL } from '../../../../components/country-map/map/mapViewMode.js';
import { useWorldStore } from '../worldStore.js';
import { NationList } from './NationList.js';
import { NationSheet } from './NationSheet.js';
import { nationNames, standingsOf } from './standings.js';
import './nations.css';
import './globe.css';
import './nationSheet.css';

const Globe = lazy(() => import('./Globe.js'));

/** The world as Argentina sees it: a globe, every country in a list, and what to do about each one. */
export function NationsPanel({ game }: { game: ConquestState }) {
  const { t, i18n } = useTranslation();
  const nation = useWorldStore((s) => s.nation);
  const visitNation = useWorldStore((s) => s.visitNation);
  const [hasGlobe] = useState(supportsWebGL);
  const browser = useRef<HTMLDivElement>(null);
  const names = useMemo(() => nationNames(i18n.language), [i18n.language]);
  const standings = useMemo(() => standingsOf(game, names), [game, names]);
  const open = standings.find(({ id }) => id === nation);
  const pick = useCallback((id: string) => visitNation(id), [visitNation]);

  const goBack = () => {
    const row = browser.current?.querySelector<HTMLElement>(`[data-nation="${nation}"]`);
    visitNation(null);
    requestAnimationFrame(() => row?.focus());
  };

  return (
    <div className="nations" data-globe={hasGlobe}>
      {hasGlobe && (
        <div className="nations-globe">
          <Map3DBoundary
            fallback={<p className="nations-globe-failed">{t('conquest.world.nations.globeFailed')}</p>}
          >
            <Suspense fallback={null}>
              <Globe standings={standings} selected={nation} onPick={pick} />
            </Suspense>
          </Map3DBoundary>
        </div>
      )}
      <div ref={browser} className="nations-browser">
        <NationList standings={standings} isHidden={!!open} onPick={pick} />
        {open && <NationSheet game={game} standing={open} onBack={goBack} />}
      </div>
    </div>
  );
}

export default NationsPanel;
