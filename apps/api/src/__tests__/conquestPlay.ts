import {
  applyConquestMove,
  conquestSetupRecord,
  createConquestGame,
  presidentialCard,
  recordConquestMove,
} from '@republica/game-engine';
import type { ConquestMove, ConquestOptions, ConquestRecord, ConquestSave } from '@republica/game-engine';

export const CONQUEST_OPTIONS: ConquestOptions = { playerName: 'Ana', home: '14' };

const CAREER: readonly ConquestMove[] = [
  { type: 'join_party', party: 'pj' },
  { type: 'run_for_office' },
  { type: 'cast_vote', ballot: 'pj' },
  { type: 'buy_ads' },
  { type: 'fundraise' },
];

function nextMoves({ game }: ConquestSave): ConquestMove[] {
  if (game.pendingEvent)
    return [
      { type: 'resolve_event', choice: 1 },
      { type: 'resolve_event', choice: 0 },
    ];
  const card = presidentialCard(game);
  if (card)
    return [{ type: 'presidential_decision', decision: card.isLaw ? { congress: 'vote' } : { choice: 0 } }];
  return [...CAREER, { type: 'militate', province: game.player.home }, { type: 'end_turn' }];
}

/** Plays a simple career for the given turns, or to the end, recording every move. */
export function playConquest(
  seed: number,
  {
    options = CONQUEST_OPTIONS,
    ticketId = null,
    turns = Infinity,
  }: {
    options?: ConquestOptions;
    ticketId?: string | null;
    turns?: number;
  } = {},
): ConquestSave & { record: ConquestRecord } {
  let game = createConquestGame(seed, options);
  let record: ConquestRecord = { ticketId, setup: conquestSetupRecord(options), moves: [] };
  while (!game.isOver && game.turn <= turns) {
    const current = game;
    const move = nextMoves({ game, record }).find(
      (option) => applyConquestMove(current, option) !== current,
    )!;
    game = applyConquestMove(game, move);
    record = recordConquestMove(record, move)!;
  }
  return { game, record };
}
