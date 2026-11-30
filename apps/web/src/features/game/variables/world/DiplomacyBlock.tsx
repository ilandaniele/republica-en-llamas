import {
  diplomaticCardStatus,
  dominantBloc,
  warCardStatus,
  type CountryId,
  type WorldState,
} from '@republica/game-engine';
import { WorldCardList } from './WorldCardList.js';
import { BLOC_LABELS, COUNTRY_LABELS } from './labels.js';

const KEY_COUNTRIES: CountryId[] = [
  'usa',
  'china',
  'brazil',
  'eu',
  'venezuela',
  'russia',
  'chile',
  'uruguay',
  'paraguay',
  'bolivia',
];

function relationTone(value: number): string {
  if (value <= -40) return 'text-crimson-400';
  if (value >= 40) return 'text-emerald-400';
  return 'text-smoke-200';
}

function formatRelation(value: number): string {
  const rounded = Math.round(value);
  return rounded > 0 ? `+${rounded}` : String(rounded);
}

export function DiplomacyBlock({ world }: { world: WorldState }) {
  const bloc = dominantBloc(world);
  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <span className="text-smoke-300">🌐 Alineamiento</span>
        <span style={{ color: 'var(--celeste)' }}>{bloc ? BLOC_LABELS[bloc] : 'Equidistante'}</span>
      </div>
      <ul className="grid grid-cols-2 gap-x-3">
        {KEY_COUNTRIES.map((id) => (
          <li key={id} className="flex justify-between">
            <span className="text-smoke-300">{COUNTRY_LABELS[id]}</span>
            <span className={`tabular-nums ${relationTone(world.relations[id])}`}>
              {formatRelation(world.relations[id])}
            </span>
          </li>
        ))}
      </ul>
      {world.tradeDeals.length > 0 && (
        <p className="text-smoke-300">
          🤝 Acuerdos:{' '}
          <span style={{ color: 'var(--gold)' }}>
            {world.tradeDeals.map((id) => COUNTRY_LABELS[id]).join(', ')}
          </span>
        </p>
      )}
      <WorldCardList title="🃏 Cartas diplomáticas" statuses={diplomaticCardStatus(world)} />
      <WorldCardList title="⚔ Cartas de guerra" statuses={warCardStatus(world)} />
    </div>
  );
}
