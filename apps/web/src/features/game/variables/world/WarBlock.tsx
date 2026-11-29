import type { WorldState } from '@republica/game-engine';
import { formatPeople } from './labels.js';

const FRONT_LABELS = { malvinas: 'Malvinas', foreign: 'Misión exterior' } as const;
const OUTCOME_LABELS = {
  victory: '🏅 Victoria militar',
  defeat: '⚠ Derrota militar',
  withdrawal: '🏳 Tropas retiradas',
} as const;

export function WarBlock({ world }: { world: WorldState }) {
  const war = world.war;
  if (!war)
    return world.warOutcome ? <p className="text-smoke-300">{OUTCOME_LABELS[world.warOutcome]}</p> : null;
  const advance = (war.progress + 100) / 2;
  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <span className="text-crimson-400">⚔ Frente {FRONT_LABELS[war.front]}</span>
        <span className="tabular-nums text-smoke-200">{formatPeople(war.troops * 1000)} soldados</span>
      </div>
      <div
        className="h-2 w-full bg-smoke-800"
        role="progressbar"
        aria-label="Avance en el frente"
        aria-valuenow={Math.round(war.progress)}
        aria-valuemin={-100}
        aria-valuemax={100}
      >
        <div className="h-full" style={{ width: `${advance}%`, background: 'var(--celeste)' }} />
      </div>
      <div className="flex justify-between text-smoke-300">
        <span>✝ Caídos {formatPeople(war.soldiersDead)}</span>
        <span>⚕ Heridos {formatPeople(war.soldiersInjured)}</span>
      </div>
    </div>
  );
}
