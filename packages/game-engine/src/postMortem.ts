import type { TurnEvent, GameOverReason } from './types.js';

export interface FatalDecision {
  turn: number;
  cardId: string;
  choiceIndex: number;
  impact: number;
}

const GAME_OVER_TO_VARIABLE: Record<GameOverReason, keyof import('./types.js').ChoiceEffect | null> = {
  hyperinflation: 'inflationDelta',
  popularityCollapse: 'popularityDelta',
  socialCollapse: 'stabilityDelta',
  bankrupt: 'foreignReservesDelta',
  impeachment: 'popularityDelta',
  term_complete: null,
  election_loss: 'popularityDelta',
  deflation_spiral: 'inflationDelta',
  nuclear_annihilation: null,
  military_defeat: null,
  assassinated: 'securityDelta',
};

export function getFatalDecision(history: TurnEvent[], reason: GameOverReason): FatalDecision | null {
  if (reason === 'term_complete' || history.length === 0) return null;

  const variable = GAME_OVER_TO_VARIABLE[reason];
  if (!variable) return null;

  let worst: FatalDecision | null = null;
  let worstImpact = 0;

  for (const event of history) {
    const delta = (event.effectsApplied[variable] as number | undefined) ?? 0;
    // For inflation/deficit, positive delta is bad; for others, negative is bad
    const isInverse = variable === 'inflationDelta' || variable === 'deficitDelta';
    const impact = isInverse ? delta : -delta;
    if (impact > worstImpact) {
      worstImpact = impact;
      worst = {
        turn: event.turn,
        cardId: event.cardId,
        choiceIndex: event.choiceIndex,
        impact: worstImpact,
      };
    }
  }

  return worst;
}

const CARDS_WITH_COUNTERFACTUAL = new Set([
  'pol_001',
  'pol_002',
  'pol_003',
  'pol_007',
  'pol_013',
  'eco_001',
  'eco_003',
  'eco_004',
  'eco_005',
  'eco_010',
  'eco_011',
  'eco_013',
  'eco_015',
  'soc_001',
  'soc_003',
  'soc_006',
  'int_006',
  'int_009',
  'cri_debt_001',
  'cri_hyper_001',
  'cri_social_001',
  'cri_legis_001',
  'cri_impeach_001',
  'char_min_001',
  'char_sind_001',
  'life_pop_001',
  'life_inf_001',
]);

export function getCounterfactualKey(fatalDecision: FatalDecision | null): string | null {
  if (!fatalDecision || !CARDS_WITH_COUNTERFACTUAL.has(fatalDecision.cardId)) return null;
  return `counterfactual.${fatalDecision.cardId}`;
}

export function getBestMomentTurn(history: TurnEvent[]): number | null {
  if (history.length === 0) return null;
  let best: { turn: number; total: number } | null = null;
  let runningPop = 0;

  for (const event of history) {
    runningPop += event.effectsApplied.popularityDelta ?? 0;
    if (!best || runningPop > best.total) {
      best = { turn: event.turn, total: runningPop };
    }
  }
  return best?.turn ?? null;
}
