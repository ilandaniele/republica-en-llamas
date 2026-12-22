import { Suspense, lazy, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { isLowerOffice } from '@republica/game-engine';
import CareerGameScreen from './career/CareerGameScreen.js';
import { CareerJourney } from '../../components/career/CareerOverview.js';
import type { GameState } from '@republica/game-engine';
import { useGameStore } from '../../stores/gameStore.js';
import { useClassicCloudStore } from '../../stores/classicCloud.js';
import { ClassicSaveStatus } from '../../components/classic-cloud/ClassicSaveStatus.js';
import { VariablesPanel } from './VariablesPanel.js';
import { CrisisAlert } from './CrisisAlert.js';
import { TensionMeter } from './TensionMeter.js';
import { TutorialOverlay } from './TutorialOverlay.js';
import { OfflineBanner } from '../../components/OfflineBanner.js';
import { TurnTransitionScreen } from './TurnTransitionScreen.js';
import { DecisionDiary } from './DecisionDiary.js';
import type { PortraitMood } from '../../components/illustrations/PixelPortrait.js';
import { getFeatureFlag, trackExperimentStarted } from '../../lib/analytics.js';
import { BuenosAiresBackground } from '../../components/illustrations/BuenosAiresBackground.js';
import { AnibalTicker } from './AnibalTicker.js';
import { PaywallModal } from '../../components/PaywallModal.js';
import { useEntitlements } from '../../hooks/useEntitlements.js';
import { useCrisisCountdown } from './screen/useCrisisCountdown.js';
import { useSoundCue } from '../../hooks/useSounds.js';
import { useCardShake } from './screen/useCardShake.js';
import { useIdlePresidentMood } from './screen/useIdlePresidentMood.js';
import { useEasterEggs } from './screen/useEasterEggs.js';
import { useChoiceHotkeys } from './screen/useChoiceHotkeys.js';
import { GameHeader } from './screen/GameHeader.js';
import { CardArea } from './screen/CardArea.js';
import { ActiveShocks, EasterEggOverlays, MilestoneToast } from './screen/GameOverlays.js';
import { PressPanel } from './press/PressPanel.js';
import { IndicatorsSummaryBar } from './variables/IndicatorsSummaryBar.js';
import { usePersistentToggle } from '../../hooks/usePersistentToggle.js';

const CountryBrief = lazy(() => import('../../components/country-map/president/CountryBrief.js'));
const PresidentCountry = lazy(() => import('../../components/country-map/president/PresidentCountry.js'));

const INDICATORS_PANEL_ID = 'indicators-panel';

function isAnyVariableBelowTen(gameState: GameState): boolean {
  return [
    gameState.political.popularity,
    gameState.political.socialStability,
    gameState.economic.marketConfidence,
    gameState.economic.currencyStrength,
    gameState.economic.foreignReserves,
  ].some((v) => v < 10);
}

function getMoodBackground(gameState: GameState): string {
  if (gameState.activeCrises.length > 0) return '#7A2A20';
  if (isAnyVariableBelowTen(gameState) || gameState.political.popularity < 35) return '#34507A';
  return 'var(--celeste-dark)';
}

function getPresidentMood(gameState: GameState): PortraitMood {
  if (gameState.activeCrises.length > 0 || isAnyVariableBelowTen(gameState)) return 'panic';
  return gameState.political.popularity > 65 ? 'victory' : 'neutral';
}

function useMidGamePaywall(turn: number | undefined) {
  const { hasEntitlement } = useEntitlements();
  const paywallTimingVariant = getFeatureFlag('paywall_timing') ?? 'after_game_over';
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    trackExperimentStarted({ experiment: 'paywall_timing', variant: paywallTimingVariant });
  }, [paywallTimingVariant]);

  const showPaywall =
    !dismissed && paywallTimingVariant === 'at_turn_5' && turn === 5 && !hasEntitlement('full_access');
  return [showPaywall, () => setDismissed(true)] as const;
}

export default function GameScreen() {
  const state = useGameStore((s) => s.gameState);
  return state && isLowerOffice(state) ? <CareerGameScreen state={state} /> : <PresidentialGameScreen />;
}

function PresidentialGameScreen() {
  const navigate = useNavigate();
  const gameState = useGameStore((s) => s.gameState);
  const currentCard = useGameStore((s) => s.currentCard);
  const pendingChoiceIndex = useGameStore((s) => s.pendingChoiceIndex);
  const isAnimating = useGameStore((s) => s.isAnimating);
  const showTransition = useGameStore((s) => s.showTransition);
  const transitionData = useGameStore((s) => s.transitionData);
  const selectChoice = useGameStore((s) => s.selectChoice);
  const confirmChoice = useGameStore((s) => s.confirmChoice);
  const dismissTransition = useGameStore((s) => s.dismissTransition);
  const presidentId = useGameStore((s) => s.presidentId);
  const isCrisisExpress = useGameStore((s) => s.isCrisisExpress);
  const timeoutSelection = useGameStore((s) => s.timeoutSelection);
  const { t } = useTranslation();
  const [showDiary, setShowDiary] = useState(false);
  const [indicatorsOpen, toggleIndicators] = usePersistentToggle('indicators.panelOpen', false);
  const tutorialComplete = useGameStore((s) => s.tutorialComplete);
  const hasSaveConflict = useClassicCloudStore((s) => s.conflict !== null);
  const [showMidGamePaywall, closeMidGamePaywall] = useMidGamePaywall(gameState?.turn);
  const controlsPaused = [
    isAnimating,
    showTransition,
    showDiary,
    showMidGamePaywall,
    hasSaveConflict,
    !tutorialComplete,
  ].some(Boolean);

  const crisisTimeLeft = useCrisisCountdown({
    card: currentCard,
    isCrisisExpress,
    paused: controlsPaused,
    onTimeout: timeoutSelection,
  });
  const cardShaking = useCardShake(currentCard);
  useSoundCue('playCardFlip', currentCard);
  const idlePresidentMood = useIdlePresidentMood();
  const { showDolarFloat, showCrowd, showConfetti, milestone } = useEasterEggs(gameState);
  useChoiceHotkeys({
    card: currentCard,
    enabled: !controlsPaused,
    pendingChoiceIndex,
    selectChoice,
    confirmChoice,
  });

  useEffect(() => {
    if (!gameState) navigate('/');
  }, [gameState, navigate]);

  if (!gameState || !currentCard) return null;

  const hasCrisis = gameState.activeCrises.length > 0;

  return (
    <div
      className="game-screen relative min-h-screen transition-colors duration-700"
      style={{ background: getMoodBackground(gameState) }}
    >
      <BuenosAiresBackground />
      <OfflineBanner />
      {gameState.career && <CareerJourney career={gameState.career} />}
      <MilestoneToast milestone={milestone} />
      <DecisionDiary isOpen={showDiary} onClose={() => setShowDiary(false)} />

      <p className="sr-only" role="status">
        {t('game.turnAnnouncement', { turn: gameState.turn, event: t(currentCard.titleKey) })}
      </p>

      <div className={`p-4 pb-12 ${hasCrisis || cardShaking ? 'animate-screen-shake' : ''}`}>
        {hasCrisis && <div className="crisis-vignette" />}

        <TutorialOverlay />

        <AnimatePresence>
          {showTransition && transitionData && (
            <TurnTransitionScreen
              key={transitionData.toTurn}
              data={transitionData}
              onDismiss={dismissTransition}
            />
          )}
        </AnimatePresence>

        <GameHeader
          gameState={gameState}
          presidentId={presidentId}
          presidentMood={idlePresidentMood ?? getPresidentMood(gameState)}
          isCrisisExpress={isCrisisExpress}
          crisisTimeLeft={crisisTimeLeft}
          onOpenDiary={() => setShowDiary(true)}
        />

        <div className="mb-4">
          <TensionMeter state={gameState} />
        </div>

        <IndicatorsSummaryBar
          state={gameState}
          open={indicatorsOpen}
          controlsId={INDICATORS_PANEL_ID}
          onToggle={toggleIndicators}
        />

        {/* Main layout: mobile = collapsible indicators, the card, the country; desktop = sidebar left, map right */}
        <div className="game-layout flex flex-col gap-4 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)_minmax(0,1fr)]">
          <aside id={INDICATORS_PANEL_ID} className={indicatorsOpen ? undefined : 'max-lg:hidden'}>
            <VariablesPanel state={gameState} />
          </aside>
          <div className="min-w-0">
            <div className="mb-4 min-h-[44px] xl:hidden">
              <Suspense fallback={null}>
                <CountryBrief state={gameState} cardId={currentCard.id} covered={showTransition} />
              </Suspense>
            </div>
            <CardArea gameState={gameState} />
            <PressPanel state={gameState} card={currentCard} paused={controlsPaused} />
          </div>
          <div className="min-w-0 lg:col-start-2 xl:col-start-3">
            <Suspense fallback={null}>
              <PresidentCountry state={gameState} cardId={currentCard.id} covered={showTransition} />
            </Suspense>
          </div>
        </div>

        {hasCrisis && (
          <div className="mt-6">
            <CrisisAlert crises={gameState.activeCrises} />
          </div>
        )}

        <ActiveShocks shocks={gameState.activeShocks} />
        <ClassicSaveStatus className="mt-4 text-center" />
      </div>

      <AnibalTicker isCrisis={hasCrisis} />
      <EasterEggOverlays showDolarFloat={showDolarFloat} showCrowd={showCrowd} showConfetti={showConfetti} />
      {showMidGamePaywall && (
        <PaywallModal
          entitlement="full_access"
          triggerPoint="mid_game_turn_5"
          onClose={closeMidGamePaywall}
        />
      )}
    </div>
  );
}
