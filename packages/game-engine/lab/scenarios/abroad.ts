import { createConquestGame } from '../../src/conquest/index.js';
import type { ConquestState } from '../../src/conquest/index.js';
import { ABROAD_ACTS } from '../../src/conquest/world/abroad/acts.js';
import type { AbroadActId } from '../../src/conquest/world/abroad/acts.js';
import { isBanned, lifeIn } from '../../src/conquest/world/abroad/state.js';
import { worldActionError } from '../../src/conquest/world/actions.js';
import { BORDERING_NATIONS, foreignCityCell } from '../../src/conquest/world/grid.js';
import { applyStoryMove } from '../../src/conquest/world/moves.js';
import type { StoryMove } from '../../src/conquest/world/moves.js';
import { answerCards } from '../../src/conquest/world/simulation.js';
import { createRng } from '../../src/utils.js';
import { noneFailed, round, scenario } from '../scenario.js';

const LADDER: readonly AbroadActId[] = ['run_abroad', 'seek_residency', 'seek_movement'];
const LOUD: readonly AbroadActId[] = ['speak_abroad', 'militate_abroad', 'meet_locals'];
/** The attention from which a careful player stops making noise. */
const CAREFUL_AT = 70;

/** A newcomer in each neighbouring country, played by somebody careful and by somebody who never lowers their voice. */
export const abroad = scenario({
  question: 'Can a foreigner make a career next door, and does making too much noise get them expelled?',
  options: { lives: 12, turns: 60 },
  run: ({ lives, turns }) => {
    const unreachable: string[] = [];
    const unpunished: string[] = [];
    const rows = BORDERING_NATIONS.map((nation) => {
      const careful = Array.from({ length: lives }, (_, seed) => liveIn(nation, seed + 1, turns, true));
      const loud = Array.from({ length: lives }, (_, seed) => liveIn(nation, seed + 1, turns, false));
      const seats = careful.filter(({ seatAt }) => seatAt !== null);
      const expelled = loud.filter(({ wasBanned }) => wasBanned).length;
      if (!seats.length) unreachable.push(nation);
      if (!expelled) unpunished.push(nation);
      return {
        nation,
        'careful: seats %': round((seats.length / lives) * 100, 0),
        'turns to the seat': round(
          seats.reduce((sum, { seatAt }) => sum + seatAt!, 0) / Math.max(1, seats.length),
        ),
        'careful: expelled %': round((careful.filter((life) => life.wasBanned).length / lives) * 100, 0),
        'loud: expelled %': round((expelled / lives) * 100, 0),
      };
    });
    return {
      rows,
      checks: [
        noneFailed(`a careful foreigner can win a seat within ${turns} turns in every country`, unreachable),
        noneFailed('somebody who never lowers their voice gets expelled sooner or later', unpunished),
      ],
    };
  },
});

function nextMove(state: ConquestState, nation: string, isCareful: boolean): StoryMove | null {
  const cell = foreignCityCell(nation)!;
  if (state.world!.hero.cell !== cell) return { type: 'walk', to: cell };
  const { attention } = lifeIn(state, nation);
  const isQuiet = isCareful && attention >= CAREFUL_AT;
  const wanted = isQuiet ? [...LADDER, 'meet_locals' as const] : [...LADDER, ...LOUD];
  const act = [...wanted, 'work_abroad' as const].find(
    (id) =>
      id in ABROAD_ACTS &&
      !(id === 'work_abroad' && isQuiet) &&
      !worldActionError(state, { type: 'act', act: id }),
  );
  return act ? { type: 'act', act } : null;
}

function liveIn(nation: string, seed: number, turns: number, isCareful: boolean) {
  const rng = createRng(seed);
  let state = createConquestGame(seed, { playerName: 'Lab', home: '14', world: true, character: 'worker' });
  let wasBanned = false;
  let seatAt: number | null = null;
  while (state.turn <= turns && !state.isOver) {
    for (let guard = 0; guard < 10; guard++) {
      state = answerCards(state, rng, () => {});
      const move = nextMove(state, nation, isCareful);
      const next = move ? applyStoryMove(state, move) : state;
      if (next === state) break;
      state = next;
      if (lifeIn(state, nation).hasSeat) seatAt ??= state.turn;
    }
    state = applyStoryMove(
      answerCards(state, rng, () => {}),
      { type: 'end_turn' },
    );
    wasBanned ||= isBanned(state, nation);
  }
  return { seatAt, wasBanned };
}
