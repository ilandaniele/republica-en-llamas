import { useTranslation } from 'react-i18next';
import type { ScenarioId } from '@republica/game-engine';
import { ScenarioIllustration } from '../../components/illustrations/ScenarioIllustration.js';
import { useGameStore } from '../../stores/gameStore.js';

interface Props {
  id: ScenarioId;
  label: string;
  period: string;
  description: string;
  locked: boolean;
  onClick: () => void;
}

export function ScenarioCard({ id, label, period, description, locked, onClick }: Props) {
  const { t } = useTranslation();
  const presidentId = useGameStore((s) => s.presidentId);
  return (
    <button type="button" className="home-era" data-locked={locked} onClick={onClick}>
      <span className="home-era-scene">
        <ScenarioIllustration id={id} presidentId={presidentId} />
        {locked && <span className="home-era-lock">{t('store.fullAccess')}</span>}
      </span>
      <span className="home-era-text">
        <strong>{label}</strong>
        <span className="home-era-period">{period}</span>
        <span>{description}</span>
      </span>
    </button>
  );
}
