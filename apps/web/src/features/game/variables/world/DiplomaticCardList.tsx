import { useTranslation } from 'react-i18next';
import { diplomaticCardStatus, type CountryId, type WorldState } from '@republica/game-engine';
import { COUNTRY_LABELS } from './labels.js';

const REQUIREMENT_LABELS: Record<string, string> = {
  ally: 'Aliado de',
  hostile: 'Hostil con',
  deal: 'Acuerdo con',
};

function requirementLabel(condition: string): string {
  const [kind, country] = condition.split(':') as [string, CountryId];
  return `${REQUIREMENT_LABELS[kind]} ${COUNTRY_LABELS[country]}`;
}

export function DiplomaticCardList({ world }: { world: WorldState }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-0.5">
      <p className="text-smoke-300">🃏 Cartas diplomáticas</p>
      <ul aria-label="Cartas diplomáticas">
        {diplomaticCardStatus(world).map(({ card, unlocked }) => (
          <li key={card.id} className="flex justify-between gap-2">
            <span className={unlocked ? 'text-emerald-400' : 'text-smoke-400'}>
              {unlocked ? '✓' : '🔒'} {t(card.titleKey)}
            </span>
            <span className="text-right text-smoke-400">{requirementLabel(card.requiredWorld)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
