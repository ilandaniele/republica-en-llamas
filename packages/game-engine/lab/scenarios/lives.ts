import { CONQUEST_CHARACTERS, createConquestGame } from '../../src/conquest/index.js';
import type { ConquestOptions } from '../../src/conquest/index.js';
import { applyStoryMove, packStoryMove, unpackStoryMove } from '../../src/conquest/world/moves.js';
import type { PackedMove } from '../../src/conquest/world/moves.js';
import { simulateWorld } from '../../src/conquest/world/simulation.js';
import type { Watcher } from '../../src/conquest/world/simulation.js';
import { noneFailed, round, scenario, timed } from '../scenario.js';
import { deepFreeze, unsound } from '../soundness.js';

/** Whole lives of every character with random legal orders, frozen after each move and replayed from the record. */
export const lives = scenario({
  question: 'Can any character get stuck, break the save or play differently when replayed?',
  options: { seeds: 2, turns: 100, from: 1 },
  run: ({ seeds, turns, from }) => {
    const crashes: string[] = [];
    const broken: string[] = [];
    const drifted: string[] = [];
    const rows = CONQUEST_CHARACTERS.map(({ id: character }) => {
      let [played, moves, ms, score] = [0, 0, 0, 0];
      for (let seed = from; seed < from + seeds; seed++) {
        const name = `${character}#${seed}`;
        const options: ConquestOptions = { playerName: 'Lab', home: '14', world: true, character };
        const record: PackedMove[] = [];
        let fault: string | null = null;
        const watch: Watcher = (state, step, move) => {
          deepFreeze(state);
          record.push(packStoryMove(move));
          if (step === 'end_turn') fault ??= unsound(state);
        };
        try {
          const [end, spent] = timed(() => simulateWorld(seed, options, watch, turns));
          const again = record.reduce(
            (state, packed) => applyStoryMove(state, unpackStoryMove(packed)!),
            createConquestGame(seed, options),
          );
          if (JSON.stringify(again) !== JSON.stringify(end)) drifted.push(name);
          played += end.turn;
          moves += record.length;
          score += end.score;
          ms += spent;
        } catch (error) {
          crashes.push(`${name} ${(error as Error).message}`);
        }
        if (fault) broken.push(`${name} ${fault}`);
      }
      return {
        character,
        turns: round(played / seeds),
        moves: round(moves / seeds),
        score: round(score / seeds, 0),
        'ms per turn': round(ms / Math.max(1, played), 2),
      };
    });
    return {
      rows,
      checks: [
        noneFailed('no life gets stuck, crashes or changes an earlier state', crashes),
        noneFailed('every turn can be saved and loaded', broken),
        noneFailed('the record of a life replays to the same end', drifted),
      ],
    };
  },
});
