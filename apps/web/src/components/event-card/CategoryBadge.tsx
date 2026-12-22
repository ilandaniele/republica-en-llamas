import { useTranslation } from 'react-i18next';
import type { EventCard } from '@republica/game-engine';

const BADGE_COLORS: Record<string, string> = {
  political: 'bg-[#1a237e]',
  economic: 'bg-[#1b5e20]',
  social: 'bg-[#a33f00]',
  international: 'bg-[#5b2a86]',
  crisis: 'bg-[#8B0000]',
};

export function CategoryBadge({ category }: { category: EventCard['category'] }) {
  const { t } = useTranslation();
  return (
    <span
      className={`mb-3 inline-block px-2 py-1 text-white ${BADGE_COLORS[category] ?? BADGE_COLORS['crisis']}`}
    >
      {t(`card.category.${category}`)}
    </span>
  );
}
