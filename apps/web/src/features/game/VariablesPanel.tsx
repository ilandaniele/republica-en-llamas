import { useTranslation } from 'react-i18next';
import { lastTurnOfRun } from '@republica/game-engine';
import type { GameState } from '@republica/game-engine';
import { useGameStore } from '../../stores/gameStore.js';
import { PlazaView } from '../../components/casa-rosada/PlazaView.js';
import { getTemperatura } from './variables/getTemperatura.js';
import { useFlashMap } from './variables/useFlashMap.js';
import { PoliticalSection } from './variables/PoliticalSection.js';
import { EconomicSection } from './variables/EconomicSection.js';
import { CongressSection } from './variables/CongressSection.js';
import { WorldSection } from './variables/world/WorldSection.js';
import { CollapsibleSection } from './variables/CollapsibleSection.js';
import { formatNumber } from '../../lib/locale.js';

interface Props {
  state: GameState;
}

function PanelHeader({ positiveStreak }: { positiveStreak: number }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-between">
      <h3>{t('indicators.title')}</h3>
      {positiveStreak >= 2 && (
        <span className="rounded-full bg-gold-400 px-3 py-0.5 text-sm font-bold text-navy-900">
          {t('game.streak', { count: positiveStreak })}
        </span>
      )}
    </div>
  );
}

function TemperatureBox({ state }: Props) {
  const { t } = useTranslation();
  const temp = getTemperatura(state);
  return (
    <div className={`rounded-lg p-3 ${temp.bg}`}>
      <p className="mb-1 text-smoke-300">{t('indicators.temperature')}</p>
      <div className={`flex items-center gap-2 font-bold ${temp.color}`}>
        <span>{t(temp.labelKey)}</span>
      </div>
    </div>
  );
}

function TurnScore({ state }: Props) {
  const { t } = useTranslation();
  const isCrisisExpress = useGameStore((s) => s.isCrisisExpress);
  const lastTurn = lastTurnOfRun(state, isCrisisExpress);
  return (
    <div className="flex justify-between border-t border-[var(--line)] pt-3">
      <div>
        <p className="text-smoke-300">{t('game.turn')}</p>
        <p className="font-bold tabular-nums">
          {Math.min(state.turn, lastTurn)}/{lastTurn}
        </p>
      </div>
      <div className="text-right">
        <p className="text-smoke-300">{t('game.score')}</p>
        <p className="font-bold tabular-nums">{formatNumber(state.score)}</p>
      </div>
    </div>
  );
}

export function VariablesPanel({ state }: Props) {
  const { t } = useTranslation();
  const { political, economic, congress } = state;
  const prevSnapshot = useGameStore((s) => s.prevVarSnapshot);
  const flashMap = useFlashMap(state, prevSnapshot);

  return (
    <div className="variables-panel pixel-border space-y-4 bg-navy-800 p-4">
      <PanelHeader positiveStreak={state.positiveStreak ?? 0} />

      <PlazaView state={state} />

      <CollapsibleSection storageKey="political" title={t('indicators.section.political')}>
        <PoliticalSection political={political} prevSnapshot={prevSnapshot} flashMap={flashMap} />
      </CollapsibleSection>
      <CollapsibleSection storageKey="economic" title={t('indicators.section.economic')}>
        <EconomicSection
          economic={economic}
          breakdown={state.lastInflationBreakdown}
          prevSnapshot={prevSnapshot}
          flashMap={flashMap}
        />
      </CollapsibleSection>
      <CollapsibleSection storageKey="congress" title={t('indicators.section.congress')}>
        <CongressSection congress={congress} />
      </CollapsibleSection>
      {state.world && (
        <CollapsibleSection storageKey="world" title={t('indicators.section.world')}>
          <WorldSection world={state.world} />
        </CollapsibleSection>
      )}
      <TemperatureBox state={state} />
      <TurnScore state={state} />
    </div>
  );
}
