import type { BuiltInEmblem, Emblem } from '@republica/game-engine';

const DRAWINGS: Record<BuiltInEmblem, string> = {
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM3.5 5l1.5-1.5L7.8 6.3 6.3 7.8zM16.2 17.7l1.5-1.5 2.8 2.8-1.5 1.5zM19 3.5 20.5 5l-2.8 2.8-1.5-1.5zM6.3 16.2l1.5 1.5L5 20.5 3.5 19z',
  star: 'M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4-6.5-3.9L5.5 22l1.7-7.4-5.7-5 7.5-.7z',
  wheat:
    'M11 9h2v13h-2zM12 1c2 2 2 5 0 7-2-2-2-5 0-7zM13 12c0-3 2-5 5-5 0 3-2 5-5 5zM11 12c0-3-2-5-5-5 0 3 2 5 5 5zM13 18c0-3 2-5 5-5 0 3-2 5-5 5zM11 18c0-3-2-5-5-5 0 3 2 5 5 5z',
  gear: 'M10 2h4v3l2 .9 2.2-2.2 2.8 2.8-2.2 2.2.9 2H23v4h-3.3l-.9 2 2.2 2.2-2.8 2.8-2.2-2.2-2 .9V22h-4v-3.6l-2-.9-2.2 2.2L3 16.9l2.2-2.2-.9-2H1v-4h3.3l.9-2L3 4.5 5.8 1.7 8 3.9l2-.9zM12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z',
  mountain: 'M1 21 9 6l4 7 3-4 7 12zM17 2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
  bridge: 'M1 8h22v3H1zM2 13h20v7h-3a7 7 0 0 0-14 0H2z',
};

interface PartyEmblemProps {
  emblem: Emblem;
  color: string;
}

/** The party's drawing in its colour, or the player's own picture. Decorative: the name is beside it. */
export function PartyEmblem({ emblem, color }: PartyEmblemProps) {
  if (emblem.kind === 'picture') {
    return <img className="conquest-emblem" src={emblem.src} alt="" width={128} height={128} />;
  }
  return (
    <svg className="conquest-emblem" viewBox="0 0 24 24" aria-hidden="true">
      <path d={DRAWINGS[emblem.id]} fill={color} fillRule="evenodd" />
    </svg>
  );
}
