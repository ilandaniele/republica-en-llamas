import type { WorldState } from '@republica/game-engine';
import { Meter } from '../Meter.js';
import { DiplomacyBlock } from './DiplomacyBlock.js';
import { PandemicBlock } from './PandemicBlock.js';
import { PopulationCounters } from './PopulationCounters.js';
import { WarBlock } from './WarBlock.js';

export function WorldSection({ world }: { world: WorldState | undefined }) {
  if (!world) return null;
  return (
    <div className="space-y-3">
      <p className="uppercase text-smoke-300">País y mundo</p>
      <PopulationCounters world={world} />
      <Meter label="Inseguridad" value={world.crime} color="bg-crimson-500" icon="🚨" inverse />
      <PandemicBlock world={world} />
      <WarBlock world={world} />
      <DiplomacyBlock world={world} />
    </div>
  );
}
