import type { GameState } from '@republica/game-engine';

export function getTemperatura(state: GameState): {
  labelKey: string;
  color: string;
  bg: string;
} {
  const vars = [
    state.political.popularity,
    state.political.socialStability,
    state.economic.marketConfidence,
    state.economic.currencyStrength,
    state.economic.foreignReserves,
  ];
  const minVar = Math.min(...vars);
  if (minVar < 10)
    return {
      labelKey: 'indicators.temperature.collapse',
      color: 'text-red-300',
      bg: 'bg-red-900/50 border-red-600 animate-pulse',
    };
  if (minVar < 25)
    return {
      labelKey: 'indicators.temperature.burning',
      color: 'text-crimson-300',
      bg: 'bg-crimson-900/40 border-crimson-700',
    };
  if (minVar < 50)
    return {
      labelKey: 'indicators.temperature.hot',
      color: 'text-gold-300',
      bg: 'bg-gold-900/30 border-gold-700',
    };
  return {
    labelKey: 'indicators.temperature.stable',
    color: 'text-emerald-300',
    bg: 'bg-emerald-900/30 border-emerald-700',
  };
}
