import { useTranslation } from 'react-i18next';
import type { WorldCardStatus } from '@republica/game-engine';
import { i18n } from '../../../../lib/i18n.js';

function requirementLabel(condition: string): string {
  const [kind, country] = condition.split(':');
  return i18n.t(`world.requires.${kind}`, { country: i18n.t(`world.country.${country}`) });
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
