import type { ConquestForce, ConquestState, UnitType } from '@republica/game-engine';
import type { ArrowKind } from './mapIds.js';

export const FORCE_BADGE: Record<ConquestForce, { fill: string; text: string }> = {
  state: { fill: '#0f2035', text: '#f5d020' },
  rebels: { fill: '#2a0c0c', text: '#ffb8b8' },
  foreign: { fill: '#1d1d1d', text: '#e0e0e0' },
  resistance: { fill: '#3a2a05', text: '#fbe98e' },
};

/** Rings round the ground of an armed organisation: the player's, and the one that competes with them. */
export const ZONE_RING = { resistance: '#ffc24a', rebels: '#ff6247' } as const;

export interface WarArrow {
  key: string;
  from: string;
  to: string;
  kind: ArrowKind;
  /** Main type of the troops on the way; unknown online. */
  unit?: UnitType;
}

/** Recent battles plus the moves open to the selected province the player commands. */
export function warArrows(
  game: ConquestState,
  selected: string | null,
  commanded: readonly string[],
): WarArrow[] {
  const battles: WarArrow[] = game.log.flatMap((entry, index) =>
    entry.kind === 'battle' && entry.turn >= game.turn - 1
      ? [
          {
            key: `battle-${index}`,
            from: entry.from,
            to: entry.to,
            kind: entry.won ? 'won' : 'held',
            ...(entry.unit && { unit: entry.unit }),
          },
        ]
      : [],
  );
  const moves: WarArrow[] =
    selected && commanded.includes(selected) && game.provinces[selected]!.troops > 1
      ? game.provinces[selected]!.adjacent.map((to) => ({
          key: `move-${to}`,
          from: selected,
          to,
          kind: 'move',
        }))
      : [];
  return [...battles, ...moves];
}
