import { useTranslation } from 'react-i18next';
import { HISTORICAL_SCENARIOS } from '@republica/game-engine';
import type { ScenarioId } from '@republica/game-engine';
import { useEntitlements } from '../../hooks/useEntitlements.js';
import { ScenarioCard } from './ScenarioCard.js';

const ERAS = Object.keys(HISTORICAL_SCENARIOS) as ScenarioId[];

export function EraPicker({ onChoose }: { onChoose: (era: ScenarioId) => void }) {
  const { t } = useTranslation();
  const { hasEntitlement } = useEntitlements();
  return (
    <div className="home-eras">
      {ERAS.map((id, index) => {
        const era = HISTORICAL_SCENARIOS[id];
        return (
          <ScenarioCard
            key={id}
            id={id}
            label={t(era.labelKey)}
            period={t(era.periodKey)}
            description={t(era.descriptionKey)}
            locked={!hasEntitlement(era.entitlementRequired)}
            index={index}
            onClick={() => onChoose(id)}
          />
        );
      })}
    </div>
  );
}
