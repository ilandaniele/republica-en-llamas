import { useTranslation } from 'react-i18next';
import type { EventCard } from '@republica/game-engine';

const BADGE_COLORS: Record<string, string> = {
  political: 'bg-[#2f4a8f]',
  economic: 'bg-[#1b5e20]',
  social: 'bg-[#a33f00]',
  international: 'bg-[#5b2a86]',
  crisis: 'bg-[#8B0000]',
};

export function CategoryBadge({ category }: { category: EventCard['category'] }) {
  const { t } = useTranslation();
  return (
    <span className={`event-category text-white ${BADGE_COLORS[category] ?? BADGE_COLORS['crisis']}`}>
      {t(`card.category.${category}`)}
    </span>
  );
}
