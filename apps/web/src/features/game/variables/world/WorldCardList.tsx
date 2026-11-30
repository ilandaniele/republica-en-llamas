import { useTranslation } from 'react-i18next';
import type { CountryId, WorldCardStatus } from '@republica/game-engine';
import { COUNTRY_LABELS } from './labels.js';

const RELATION_LABELS: Record<string, string> = {
  ally: 'Aliado de',
  hostile: 'Hostil con',
  deal: 'Acuerdo con',
};

const FLAG_LABELS: Record<string, string> = {
  war: 'En guerra',
  noWar: 'Sin guerra',
};

function requirementLabel(condition: string): string {
  const [kind, country] = condition.split(':') as [string, CountryId | undefined];
  return country ? `${RELATION_LABELS[kind]} ${COUNTRY_LABELS[country]}` : (FLAG_LABELS[kind] ?? kind);
}

interface WorldCardListProps {
  title: string;
  statuses: WorldCardStatus[];
}

export function WorldCardList({ title, statuses }: WorldCardListProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-0.5">
      <p className="text-smoke-300">{title}</p>
      <ul aria-label={title}>
        {statuses.map(({ card, unlocked }) => (
          <li key={card.id} className="flex justify-between gap-2">
            <span className={unlocked ? 'text-emerald-400' : 'text-smoke-400'}>
              {unlocked ? '✓' : '🔒'} {t(card.titleKey)}
            </span>
            <span className="shrink-0 whitespace-nowrap text-smoke-400">
              {requirementLabel(card.requiredWorld)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
