import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { HISTORICAL_SCENARIOS } from '@republica/game-engine';
import type { CareerStartOffice, Difficulty, ScenarioId } from '@republica/game-engine';
import { useEntitlements } from '../../hooks/useEntitlements.js';
import { trackGameStarted } from '../../lib/analytics.js';
import { useGameStore } from '../../stores/gameStore.js';
import { startRun } from '../../stores/startRun.js';

type RunMode = 'normal' | 'historical' | 'daily';

export function useRunLauncher() {
  const navigate = useNavigate();
  const { hasEntitlement } = useEntitlements();
  const presidentId = useGameStore((s) => s.presidentId);
  const setScenario = useGameStore((s) => s.setScenario);
  const setCareerStart = useGameStore((s) => s.setCareerStart);
  const starting = useRef(false);
  const [lockedEra, setLockedEra] = useState(false);

  const launch = async (
    difficulty: Difficulty,
    mode: RunMode,
    setup: { era?: ScenarioId; office?: CareerStartOffice | null } = {},
  ) => {
    if (starting.current) return;
    starting.current = true;
    setScenario(setup.era ?? null);
    setCareerStart(setup.office ?? null);
    try {
      if (!(await startRun(difficulty, { daily: mode === 'daily' }))) return;
      trackGameStarted({ difficulty, president: presidentId, mode });
      navigate('/president');
    } finally {
      starting.current = false;
    }
  };

  return {
    lockedEra,
    closePaywall: () => setLockedEra(false),
    startNormal: (difficulty: Difficulty, office: CareerStartOffice | null = null) =>
      launch(difficulty, 'normal', { office }),
    startDaily: () => launch('normal', 'daily'),
    startEra: async (era: ScenarioId) => {
      if (!hasEntitlement(HISTORICAL_SCENARIOS[era].entitlementRequired)) return setLockedEra(true);
      await launch('hard', 'historical', { era });
    },
  };
}
