import { populationSummary, type WorldState } from '@republica/game-engine';
import { formatPeople } from './labels.js';

interface CounterProps {
  icon: string;
  label: string;
  value: number;
  tone: string;
}

function Counter({ icon, label, value, tone }: CounterProps) {
  return (
    <div className="flex flex-col">
      <span className="text-smoke-300">
        {icon} {label}
      </span>
      <span className={`tabular-nums ${tone}`}>{formatPeople(value)}</span>
    </div>
  );
}

export function PopulationCounters({ world }: { world: WorldState }) {
  const { healthy, infected, dead, injured } = populationSummary(world);
  return (
    <div className="grid grid-cols-2 gap-2">
      <Counter icon="♥" label="Sanos" value={healthy} tone="text-smoke-200" />
      <Counter icon="✚" label="Contagiados" value={infected} tone="text-smoke-200" />
      <Counter
        icon="✝"
        label="Muertos"
        value={dead}
        tone={dead > 0 ? 'text-crimson-400' : 'text-smoke-200'}
      />
      <Counter icon="⚕" label="Heridos" value={injured} tone="text-smoke-200" />
    </div>
  );
}
