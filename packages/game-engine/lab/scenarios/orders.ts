import { CONQUEST_CHARACTERS } from '../../src/conquest/index.js';
import type { ConquestState } from '../../src/conquest/index.js';
import { applyStoryMove, packStoryMove, unpackStoryMove } from '../../src/conquest/world/moves.js';
import type { PackedMove, StoryMove } from '../../src/conquest/world/moves.js';
import { simulateWorld } from '../../src/conquest/world/simulation.js';
import type { Watcher } from '../../src/conquest/world/simulation.js';
import { createRng } from '../../src/utils.js';
import { noneFailed, scenario } from '../scenario.js';
import { deepFreeze, unsound } from '../soundness.js';

const NOISE: readonly unknown[] = [
  -1,
  0,
  1,
  2,
  3,
  47,
  1859,
  3599,
  1e9,
  0.5,
  '02',
  '14',
  '99',
  'cl',
  'zz',
  '',
  true,
  null,
  {},
];

/** With a card on the table only its answers are accepted, which would leave every other order untried. */
const isFree = (state: ConquestState): boolean =>
  !state.isOver && state.actionPoints > 1 && !state.world!.cards.length && !state.pendingEvent;

/** Real moves gathered from other lives, sent to games they were not meant for, half of them with a field spoilt. */
export const orders = scenario({
  question: 'Does an order out of place or out of turn ever break the game or come for free?',
  options: { games: 12, shots: 24000, turns: 40 },
  run: ({ games, shots, turns }) => {
    const moves: StoryMove[] = [];
    const states: [name: string, state: ConquestState][] = [];
    for (let game = 0; game < games; game++) {
      const { id: character } = CONQUEST_CHARACTERS[(game * 5) % CONQUEST_CHARACTERS.length]!;
      const stopAt = 5 + ((game * 7) % turns);
      let found: ConquestState | null = null;
      const watch: Watcher = (state, _step, move) => {
        moves.push(move);
        if (state.turn >= stopAt && isFree(state)) found ??= state;
      };
      const end = simulateWorld(game + 1, { character }, watch, turns);
      states.push([`${character}#${game + 1}`, found ?? end]);
    }
    const rng = createRng(77);
    const pick = <T>(items: readonly T[]): T => items[Math.floor(rng() * items.length)]!;
    const spoil = (packed: PackedMove): unknown => {
      if (!Array.isArray(packed)) return { ...packed, [pick(Object.keys(packed))]: pick(NOISE) };
      return packed.map((value, place) => (place > 0 && rng() < 0.7 ? pick(NOISE) : value));
    };
    const crashes: string[] = [];
    const broken: string[] = [];
    const gained: string[] = [];
    const taken = new Map<string, number>();
    for (const [name, state] of states) {
      deepFreeze(state);
      for (let shot = 0; shot < shots / games; shot++) {
        const move = unpackStoryMove(rng() < 0.5 ? spoil(packStoryMove(pick(moves))) : pick(moves));
        if (!move) continue;
        try {
          const next = applyStoryMove(state, move);
          if (next === state) continue;
          taken.set(move.type, (taken.get(move.type) ?? 0) + 1);
          const fault = unsound(next);
          if (fault) broken.push(`${name} ${JSON.stringify(move)} ${fault}`);
          if (next.turn === state.turn && next.actionPoints > state.actionPoints)
            gained.push(`${name} ${JSON.stringify(move)}`);
        } catch (error) {
          crashes.push(`${name} ${JSON.stringify(move)} ${(error as Error).message}`);
        }
      }
    }
    return {
      rows: [...taken].sort(([, a], [, b]) => b - a).map(([order, accepted]) => ({ order, accepted })),
      checks: [
        noneFailed('no order crashes the game', crashes),
        noneFailed('every order accepted leaves a game that can be saved', broken),
        noneFailed('no order gives actions back', gained),
      ],
    };
  },
});
