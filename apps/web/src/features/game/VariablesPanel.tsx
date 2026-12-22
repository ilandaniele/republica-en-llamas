import { lastTurnOfRun } from '@republica/game-engine';
import type { GameState } from '@republica/game-engine';
import { useGameStore } from '../../stores/gameStore.js';
import { CasaRosadaScene } from '../../components/casa-rosada/CasaRosadaScene.js';
import { getTemperatura } from './variables/getTemperatura.js';
import { useFlashMap } from './variables/useFlashMap.js';
import { PoliticalSection } from './variables/PoliticalSection.js';
import { EconomicSection } from './variables/EconomicSection.js';
import { CongressSection } from './variables/CongressSection.js';
import { WorldSection } from './variables/world/WorldSection.js';
import { CollapsibleSection } from './variables/CollapsibleSection.js';

interface Props {
  state: GameState;
}

function PanelHeader({ positiveStreak }: { positiveStreak: number }) {
  return (
    <div
      className="flex items-center justify-between"
      style={{ borderBottom: '2px solid var(--celeste-dark)', paddingBottom: '8px' }}
    >
      <h3 style={{ color: 'var(--celeste)' }} className="uppercase">
        Termómetro nacional
      </h3>
      {positiveStreak >= 2 && (
        <span
          style={{
            background: 'var(--gold)',
            color: '#0D1B2A',
            padding: '2px 5px',
          }}
        >
          🔥 RACHA ×{positiveStreak}
        </span>
      )}
    </div>
  );
}

function TemperatureBox({ state }: Props) {
  const temp = getTemperatura(state);
  return (
    <div className={`p-3 ${temp.bg}`} style={{ border: '2px solid currentColor' }}>
      <p className="mb-1 uppercase text-smoke-500">TEMPERATURA</p>
      <div className={`flex items-center gap-2 font-bold ${temp.color}`}>
        <span>{temp.emoji}</span>
        <span>{temp.label}</span>
      </div>
    </div>
  );
}

function TurnScore({ state }: Props) {
  const isCrisisExpress = useGameStore((s) => s.isCrisisExpress);
  const lastTurn = lastTurnOfRun(state, isCrisisExpress);
  return (
    <div className="flex justify-between pt-3" style={{ borderTop: '2px solid var(--celeste-dark)' }}>
      <div>
        <p className="text-smoke-300">TURNO</p>
        <p style={{ color: 'var(--gold)' }}>
          {Math.min(state.turn, lastTurn)}/{lastTurn}
        </p>
      </div>
      <div className="text-right">
        <p className="text-smoke-300">Puntaje</p>
        <p style={{ color: 'var(--gold)' }}>{state.score.toLocaleString()}</p>
      </div>
    </div>
  );
}

export function VariablesPanel({ state }: Props) {
  const { political, economic, congress } = state;
  const prevSnapshot = useGameStore((s) => s.prevVarSnapshot);
  const flashMap = useFlashMap(state, prevSnapshot);

  return (
    <div className="variables-panel pixel-border space-y-4 bg-navy-800 p-4">
      <PanelHeader positiveStreak={state.positiveStreak ?? 0} />

      <CasaRosadaScene state={state} />

      <CollapsibleSection storageKey="political" title="Política">
        <PoliticalSection political={political} prevSnapshot={prevSnapshot} flashMap={flashMap} />
      </CollapsibleSection>
      <CollapsibleSection storageKey="economic" title="Economía">
        <EconomicSection
          economic={economic}
          breakdown={state.lastInflationBreakdown}
          prevSnapshot={prevSnapshot}
          flashMap={flashMap}
        />
      </CollapsibleSection>
      <CollapsibleSection storageKey="congress" title="Congreso">
        <CongressSection congress={congress} />
      </CollapsibleSection>
      {state.world && (
        <CollapsibleSection storageKey="world" title="País y mundo">
          <WorldSection world={state.world} />
        </CollapsibleSection>
      )}
      <TemperatureBox state={state} />
      <TurnScore state={state} />
    </div>
  );
}
