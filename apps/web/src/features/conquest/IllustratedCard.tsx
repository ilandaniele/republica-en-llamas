import type { ReactNode } from 'react';
import type { EventCard } from '@republica/game-engine';
import { CategoryBadge } from '../../components/event-card/CategoryBadge.js';

interface Props {
  category: EventCard['category'];
  titleId: string;
  title: string;
  illustration: ReactNode;
  /** What happened, under the title. */
  body: ReactNode;
  /** What to decide. */
  children: ReactNode;
}

/** The inside of a classic card: full-width scene, coloured category, title and what to decide. */
export function IllustratedCard({ category, titleId, title, illustration, body, children }: Props) {
  return (
    <>
      <div className="event-brief">
        <div className="event-art relative w-full overflow-hidden">{illustration}</div>
        <div className="event-heading">
          <CategoryBadge category={category} />
          <h2 id={titleId} className="event-title">
            {title}
          </h2>
        </div>
        {body}
      </div>
      <div className="event-content conquest-card-content">{children}</div>
    </>
  );
}
