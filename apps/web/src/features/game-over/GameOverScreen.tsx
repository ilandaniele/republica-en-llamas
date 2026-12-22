import { Suspense, lazy, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { getAnibalLineKey, isLowerOffice } from '@republica/game-engine';
import { CareerEndScreen } from './CareerEndScreen.js';
import { CareerJourney } from '../../components/career/CareerOverview.js';
import { useGameStore } from '../../stores/gameStore.js';
import { useSoundCue } from '../../hooks/useSounds.js';
import { trackGameOver } from '../../lib/analytics.js';
import { ShareImageCard } from './ShareImageCard.js';
import { ShareSection } from './ShareSection.js';
import { GameOverActions } from './GameOverActions.js';
import { buildViralText } from './gameOverCopy.js';
import { NewspaperFront } from './newspaper/NewspaperFront.js';
import { NewspaperRecap } from './newspaper/NewspaperRecap.js';
import { StatBoxes } from './newspaper/StatBoxes.js';
import { ScoreReport } from './newspaper/ScoreReport.js';
import { CasaRosadaScene } from '../../components/casa-rosada/CasaRosadaScene.js';

const PresidentCountry = lazy(() => import('../../components/country-map/president/PresidentCountry.js'));

export default function GameOverScreen() {
  const state = useGameStore((s) => s.gameState);
  return state && isLowerOffice(state) ? <CareerEndScreen state={state} /> : <PresidentialGameOverScreen />;
}

function PresidentialGameOverScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const gameState = useGameStore((s) => s.gameState);
  const personalBest = useGameStore((s) => s.personalBest);
  const updatePersonalBest = useGameStore((s) => s.updatePersonalBest);
  const presidentId = useGameStore((s) => s.presidentId);
  const isCrisisExpress = useGameStore((s) => s.isCrisisExpress);
  const isCounterfactual = useGameStore((s) => s.isCounterfactual);
  const shareCardRef = useRef<HTMLDivElement>(null);
  useSoundCue(gameState?.gameOverReason === 'term_complete' ? 'playVictoryTick' : 'playGameOver');

  useEffect(() => {
    if (!gameState?.career && !isCounterfactual) updatePersonalBest();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (gameState) {
      trackGameOver({
        turns_survived: gameState.turn,
        reason: gameState.gameOverReason ?? 'hyperinflation',
        score: gameState.score,
        difficulty: gameState.difficulty,
        president: presidentId,
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Guard: if no game state, navigate away (must be in useEffect, not in render)
  useEffect(() => {
    if (!gameState) navigate('/');
  }, [gameState, navigate]);

  if (!gameState) return null;

  const reason = gameState.gameOverReason ?? 'hyperinflation';
  const isWin = reason === 'term_complete';
  const anibalLine = t(getAnibalLineKey(gameState));
  const viralText = buildViralText(gameState, reason, presidentId, anibalLine);

  return (
    <>
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex min-h-screen items-center justify-center p-6"
        style={{ background: 'var(--night-blue)' }}
      >
        <div className="w-full max-w-2xl">
          <div className="pixel-border mb-4 overflow-hidden">
            <CasaRosadaScene state={gameState} outcome={reason} />
          </div>
          <div className="pixel-border overflow-hidden bg-[#f4f4f0] text-smoke-900">
            <NewspaperFront turn={gameState.turn} reason={reason} presidentId={presidentId} isWin={isWin} />
            <NewspaperRecap history={gameState.history} />
            <StatBoxes gameState={gameState} isWin={isWin} />
            <ScoreReport
              gameState={gameState}
              reason={reason}
              isWin={isWin}
              personalBest={personalBest}
              isCrisisExpress={isCrisisExpress}
              anibalLine={anibalLine}
            />
          </div>
          <div className="mt-4">
            <Suspense fallback={null}>
              <PresidentCountry state={gameState} />
            </Suspense>
          </div>
          {gameState.career && <CareerJourney career={gameState.career} />}
          <ShareSection viralText={viralText} shareCardRef={shareCardRef} />
          <GameOverActions />
        </div>
      </m.div>

      <ShareImageCard
        ref={shareCardRef}
        gameState={gameState}
        presidentId={presidentId}
        score={gameState.score}
      />
    </>
  );
}
