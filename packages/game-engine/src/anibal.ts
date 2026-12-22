import type { GameState } from './types.js';

interface RadioRule {
  id: string;
  lineCount: number;
  condition: (state: GameState) => boolean;
}

/** Highest priority first: the first rule that matches picks the comment. */
export const ANIBAL_RULES: RadioRule[] = [
  {
    id: 'hyperinflation',
    lineCount: 4,
    condition: (s) => s.economic.inflation > 80,
  },
  {
    id: 'highInflation',
    lineCount: 4,
    condition: (s) => s.economic.inflation > 40 && s.economic.inflation <= 80,
  },
  {
    id: 'politicalCrisis',
    lineCount: 4,
    condition: (s) =>
      s.activeCrises.some((c) => c.type === 'legislativeRebellion' || c.type === 'impeachmentAttempt'),
  },
  {
    id: 'veryUnpopular',
    lineCount: 4,
    condition: (s) => s.political.popularity < 20,
  },
  {
    id: 'unpopular',
    lineCount: 3,
    condition: (s) => s.political.popularity < 35,
  },
  {
    id: 'unstable',
    lineCount: 3,
    condition: (s) => s.political.socialStability < 25,
  },
  {
    id: 'goodEconomy',
    lineCount: 3,
    condition: (s) => s.economic.marketConfidence > 70 && s.economic.inflation < 20,
  },
  {
    id: 'imf',
    lineCount: 3,
    condition: (s) => s.political.popularity < 40 && s.economic.publicDeficit > 50,
  },
  {
    id: 'lowReserves',
    lineCount: 3,
    condition: (s) => s.economic.foreignReserves < 20,
  },
  {
    id: 'lateTerm',
    lineCount: 3,
    condition: (s) => s.turn > 30,
  },
  {
    id: 'firstTurns',
    lineCount: 3,
    condition: (s) => s.turn <= 5,
  },
  {
    id: 'finalStretch',
    lineCount: 3,
    condition: (s) => s.turn >= 45,
  },
  {
    id: 'general',
    lineCount: 8,
    condition: () => true,
  },
];

export function getAnibalLineKey(state: GameState): string {
  const { id, lineCount } = ANIBAL_RULES.find(({ condition }) => condition(state))!;
  const index = (state.turn + state.score) % lineCount;
  return `radio.${id}.${Number.isInteger(index) && index > 0 ? index : 0}`;
}
