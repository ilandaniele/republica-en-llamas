import {
  FOREIGN_CITIES,
  cellDistance,
  heroRoute,
  isBorderClosed,
  isInside,
  nationHere,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';

/** The closest foreign city with its border open, and the turns it takes; none for whoever is already out. */
export function nearestAbroad(game: ConquestState): { cell: number; turns: number }[] {
  if (nationHere(game) || isInside(game)) return [];
  const { cell: here } = game.world!.hero;
  const [nearest] = FOREIGN_CITIES.filter(({ nation }) => !isBorderClosed(game, nation)).sort(
    (a, b) => cellDistance(here, a.cell) - cellDistance(here, b.cell),
  );
  const route = nearest && heroRoute(game, nearest.cell);
  return route ? [{ cell: nearest.cell, turns: route.turns }] : [];
}
