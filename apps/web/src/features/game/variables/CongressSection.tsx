import { CHAMBERS, chamberBlocs, type ChamberBlocs, type GameState } from '@republica/game-engine';

type Chamber = keyof typeof CHAMBERS;

const CHAMBER_LABELS: Record<Chamber, string> = { diputados: 'Diputados', senado: 'Senado' };

function ChamberBar({ chamber, blocs }: { chamber: Chamber; blocs: ChamberBlocs }) {
  const { seats, quorum } = CHAMBERS[chamber];
  const opposition = blocs.hardOpposition + blocs.softOpposition;
  const segments = [
    { label: 'Gobierno', value: blocs.government, style: { background: 'var(--celeste)' } },
    { label: 'Independientes', value: blocs.independent, className: 'bg-smoke-600' },
    { label: 'Oposición', value: opposition, className: 'bg-crimson-500' },
  ];
  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <span className="text-smoke-300">{CHAMBER_LABELS[chamber]}</span>
        <span className="text-smoke-300">
          {seats} bancas · quórum {quorum}
        </span>
      </div>
      <div className="flex h-3 gap-0.5 overflow-hidden" style={{ border: '2px solid #444' }}>
        {segments.map((segment) => (
          <div
            key={segment.label}
            className={`transition-[width] duration-700 ${segment.className ?? ''}`}
            style={{ width: `${(segment.value / seats) * 100}%`, ...segment.style }}
            title={`${segment.label}: ${segment.value}`}
          />
        ))}
      </div>
      <div className="congress-seats grid gap-1">
        <span style={{ color: 'var(--celeste)' }}>Gobierno: {blocs.government}</span>
        <span className="text-smoke-300">Independientes: {blocs.independent}</span>
        <span className="text-crimson-300">Oposición: {opposition}</span>
      </div>
    </div>
  );
}

export function CongressSection({ congress }: { congress: GameState['congress'] }) {
  return (
    <div className="space-y-2">
      <p className="uppercase text-smoke-300">Congreso</p>
      {(Object.keys(CHAMBERS) as Chamber[]).map((chamber) => (
        <ChamberBar key={chamber} chamber={chamber} blocs={chamberBlocs(congress, chamber)} />
      ))}
      <div className="flex justify-between">
        <span className="text-smoke-300">Leyes aprobadas</span>
        <span style={{ color: 'var(--gold)' }}>{congress.lawsPassedThisRun}</span>
      </div>
    </div>
  );
}
