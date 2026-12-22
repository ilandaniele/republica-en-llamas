import { useTranslation } from 'react-i18next';
import type { WorldState } from '@republica/game-engine';
import { Meter } from '../Meter.js';
import { DiplomacyBlock } from './DiplomacyBlock.js';
import { PandemicBlock } from './PandemicBlock.js';
import { PopulationCounters } from './PopulationCounters.js';
import { WarBlock } from './WarBlock.js';

export function WorldSection({ world }: { world: WorldState | undefined }) {
  const { t } = useTranslation();
  if (!world) return null;
  return (
    <div className="space-y-3">
      <p className="uppercase text-smoke-300">{t('indicators.section.world')}</p>
      <PopulationCounters world={world} />
      <Meter label={t('meter.crime')} value={world.crime} color="bg-crimson-500" icon="🚨" inverse />
      <PandemicBlock world={world} />
      <WarBlock world={world} />
      <DiplomacyBlock world={world} />
    </div>
  );
}
