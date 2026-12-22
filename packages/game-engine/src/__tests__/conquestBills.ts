import { createConquestGame, lawInitiative, lawSession, presidentialCard } from '../index.js';
import { drawNationalCard } from '../conquest/nationalCards.js';
import type { ConquestAction, ConquestState, GameState, LawDecision } from '../index.js';

export const president = (seed = 1) =>
  createConquestGame(seed, {
    playerName: 'Ana',
    home: '50',
    scenarioId: 'convertibilidad',
    startAs: 'president',
  });

export const decide = (decision: LawDecision): ConquestAction => ({
  type: 'presidential_decision',
  decision,
});

/** The first bill of a kind that waits for a president with some approval, over a few seeds. */
export function withBill(
  initiative: 'executive' | 'opposition',
  matches: (game: ConquestState) => boolean = () => true,
  congress: Partial<GameState['congress']> = {},
): ConquestState {
  for (let seed = 1; seed <= 400; seed += 1) {
    const base = president(seed);
    const { game: opening } = base.presidency!;
    for (const turn of [4, 8, 11, 17, 21, 22, 23, 29]) {
      const national: GameState = { ...opening, turn, congress: { ...opening.congress, ...congress } };
      const cardId = drawNationalCard(national).id;
      const game = {
        ...base,
        presidency: { ...base.presidency!, game: national, cardId },
        pendingEvent: null,
      };
      const card = presidentialCard(game);
      if (card?.isLaw && lawInitiative(card) === initiative && matches(game)) return game;
    }
  }
  throw new Error(`No ${initiative} bill found`);
}

export const session = (game: ConquestState, decision: LawDecision) =>
  lawSession(game.presidency!.game, presidentialCard(game)!, decision);
