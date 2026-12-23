import { useEffect, useRef } from 'react';
import type { GameState } from '@republica/game-engine';
import { useTransientValue } from '../../../hooks/useTransientValue.js';

const MILESTONES = [10, 20, 30, 40];

/** Throws confetti every time a law is passed. */
function useConfetti(lawsPassed: number | undefined) {
  const [showConfetti, flashConfetti] = useTransientValue(false);
  const prevLawsPassedRef = useRef(0);

  useEffect(() => {
    if (lawsPassed === undefined) return;
    if (lawsPassed > prevLawsPassedRef.current) flashConfetti(true, 3000);
    prevLawsPassedRef.current = lawsPassed;
  }, [lawsPassed, flashConfetti]);

  return showConfetti;
}

/** Milestone toast at turns 10, 20, 30 and 40, once per run. */
function useMilestone(turn: number | undefined) {
  const [milestone, showMilestone] = useTransientValue<number | null>(null);
  const shownMilestonesRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (turn === undefined || !MILESTONES.includes(turn) || shownMilestonesRef.current.has(turn)) return;
    shownMilestonesRef.current.add(turn);
    showMilestone(turn, 4000);
  }, [turn, showMilestone]);

  return milestone;
}

export function useEasterEggs(gameState: GameState | null) {
  return {
    showConfetti: useConfetti(gameState?.congress.lawsPassedThisRun),
    milestone: useMilestone(gameState?.turn),
  };
}
