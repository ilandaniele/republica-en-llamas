import type { ReactNode } from 'react';
import type { EventCard } from '@republica/game-engine';
import { CategoryBadge } from '../../components/event-card/CategoryBadge.js';

interface Props {
  category: EventCard['category'];
  titleId: string;
  title: string;
  illustration: ReactNode;
  children: ReactNode;
}

/** The inside of a classic card: coloured category, title, full-width scene and what to decide. */
export function IllustratedCard({ category, titleId, title, illustration, children }: Props) {
  return (
    <>
      <div className="event-heading">
        <CategoryBadge category={category} />
        <h2 id={titleId} className="event-title">
          {title}
        </h2>
      </div>
      <div className="event-art relative w-full overflow-hidden border-y-4 border-[#111]">{illustration}</div>
      <div className="event-content conquest-card-content">{children}</div>
    </>
  );
}
