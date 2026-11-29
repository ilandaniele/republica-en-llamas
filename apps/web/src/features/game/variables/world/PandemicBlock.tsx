import { PROVINCE_IDS, provinceCases, type WorldState } from '@republica/game-engine';
import { POLICY_LABELS, PROVINCE_LABELS, formatPeople } from './labels.js';

export function PandemicBlock({ world }: { world: WorldState }) {
  const pandemic = world.pandemic;
  if (!pandemic) return null;
  const cases = provinceCases(world);
  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <span className="text-smoke-300">🦠 Pandemia</span>
        <span style={{ color: 'var(--celeste)' }}>{POLICY_LABELS[pandemic.policy]}</span>
      </div>
      {pandemic.hospitalsOverloaded && <p className="text-crimson-400">⚠ Hospitales colapsados</p>}
      <div className="flex justify-between">
        <span className="text-smoke-300">💉 Vacunados</span>
        <span className="text-smoke-200">{Math.round(pandemic.vaccinated * 100)}%</span>
      </div>
      <ul className="grid grid-cols-2 gap-x-3">
        {PROVINCE_IDS.map((id) => (
          <li key={id} className="flex justify-between">
            <span className="text-smoke-300">{PROVINCE_LABELS[id]}</span>
            <span className="tabular-nums text-smoke-200">{formatPeople(cases[id])}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
