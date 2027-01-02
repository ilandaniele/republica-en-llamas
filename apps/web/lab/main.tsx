import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { LazyMotion } from 'framer-motion';
import { MemoryRouter } from 'react-router';
import { AuthContext } from '../src/app/authContext.js';
import { queryClient } from '../src/app/queryClient.js';
import { UserMotionConfig } from '../src/components/UserMotionConfig.js';
import { rememberQuality } from '../src/components/country-map/map3d/graphics/quality.js';
import { MAP_VIEW_KEY } from '../src/components/country-map/map/mapViewMode.js';
import ConquestScreen from '../src/features/conquest/ConquestScreen.js';
import { initI18n } from '../src/lib/i18n.js';
import { PLAY_PATH } from '../src/lib/paths.js';
import '../src/styles/theme.css';
import '../src/styles/fonts.css';
import { fillCountry, followMarch, marchEveryone } from './game.js';
import { glCount, resetCount, watchGl } from './glWatch.js';
import './lab.css';

const SIGNED_OUT = { user: null, loading: false };
const chosen = new URLSearchParams(window.location.search);
const units = Number(chosen.get('units') ?? 32);
const seed = Number(chosen.get('seed') ?? 5);

const loadMotionFeatures = () => import('../src/lib/motionFeatures.js').then((mod) => mod.default);

/** The real screen of the game, with a country made for the occasion and its numbers on top. */
function Lab() {
  const [isOpen, setOpen] = useState(true);
  const [count, setCount] = useState(glCount);
  useEffect(() => {
    window.lab = {
      fill: fillCountry,
      march: marchEveryone,
      followMarch,
      open: setOpen,
      count: glCount,
      resetCount,
    };
    const timer = setInterval(() => setCount(glCount()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      {isOpen && <ConquestScreen />}
      <aside className="lab-panel" aria-label="Lab">
        <output>
          {units} armies, {count.frames} frames, {count.contexts} contexts, {count.held.textures} textures,{' '}
          {count.held.buffers} buffers, {(count.gpuMs.at(-1) ?? 0).toFixed(1)} ms GPU
        </output>
        <button type="button" onClick={marchEveryone}>
          March
        </button>
        <button type="button" onClick={() => setOpen(!isOpen)}>
          {isOpen ? 'Leave' : 'Enter'}
        </button>
      </aside>
    </>
  );
}

localStorage.setItem(MAP_VIEW_KEY, '3d');
localStorage.setItem('conquest.guide.seen', '1');
const quality = chosen.get('quality');
if (quality === 'high' || quality === 'light') rememberQuality(quality);
watchGl();
fillCountry(units, seed);
void initI18n().then(() =>
  createRoot(document.getElementById('root')!).render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={SIGNED_OUT}>
        <LazyMotion features={loadMotionFeatures} strict>
          <UserMotionConfig>
            <MemoryRouter initialEntries={[PLAY_PATH]}>
              <Lab />
            </MemoryRouter>
          </UserMotionConfig>
        </LazyMotion>
      </AuthContext.Provider>
    </QueryClientProvider>,
  ),
);
