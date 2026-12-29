import { ACTS, CITIES, PLACES, cellDistance, heroRoute, suitsPlayer } from '@republica/game-engine';
import type { ActId, ConquestState } from '@republica/game-engine';

type SpotKind = (typeof PLACES)[number]['kind'] | 'city';

export interface Destination {
  kind: SpotKind;
  cell: number;
  turns: number;
  /** What the player could do on arrival. */
  acts: ActId[];
}

const ACT_IDS = Object.keys(ACTS) as ActId[];
const SPOTS: readonly { kind: SpotKind; cell: number }[] = [
  ...PLACES,
  ...CITIES.map(({ cell }) => ({ kind: 'city' as const, cell })),
];

/** Only what the place itself offers: some things can be done anywhere. */
const actsAt = (game: ConquestState, kind: SpotKind): ActId[] =>
  ACT_IDS.filter((id) => {
    const { at, error } = ACTS[id];
    const refusal = error?.(game) ?? null;
    return at?.includes(kind) && suitsPlayer(game, id) && (refusal === null || refusal === 'needs_arms');
  });

/** The closest place of each kind with something to do in it, the nearest first. */
export function destinations(game: ConquestState): Destination[] {
  const { cell: here } = game.world!.hero;
  const byDistance = SPOTS.filter(({ cell }) => cell !== here).sort(
    (a, b) => cellDistance(here, a.cell) - cellDistance(here, b.cell),
  );
  const nearest = byDistance.filter(
    ({ kind }, index) => byDistance.findIndex((spot) => spot.kind === kind) === index,
  );
  return nearest.flatMap(({ kind, cell }) => {
    const acts = actsAt(game, kind);
    const route = acts.length ? heroRoute(game, cell) : null;
    return route ? [{ kind, cell, turns: route.turns, acts }] : [];
  });
}
