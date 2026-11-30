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
  const unlockedCount = statuses.filter((status) => status.unlocked).length;
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none justify-between text-smoke-300 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="inline-block transition-transform group-open:rotate-90">▸</span> {title}
        </span>
        <span className="tabular-nums text-smoke-400">
          {unlockedCount}/{statuses.length}
        </span>
      </summary>
      <ul aria-label={title} className="mt-0.5 space-y-0.5">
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
    </details>
  );
}
