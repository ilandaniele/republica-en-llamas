import { applyConquestMove } from '../../src/conquest/moves.js';
import { conquestActionError } from '../../src/conquest/rules.js';
import { CONQUEST_CHARACTERS, createConquestGame } from '../../src/conquest/index.js';
import type { ConquestAction, ConquestState } from '../../src/conquest/index.js';
import { createRng } from '../../src/utils.js';
import { worldActionError } from '../../src/conquest/world/actions.js';
import { TIRED, energyOf } from '../../src/conquest/world/energy.js';
import { applyStoryMove } from '../../src/conquest/world/moves.js';
import { answerCards } from '../../src/conquest/world/simulation.js';
import { noneFailed, round, scenario } from '../scenario.js';

const REST = { type: 'act', act: 'rest' } as const;
/** Orders a person gives in a day until they stop: how many of them tire, and whether they ever lie down. */
const HABITS = {
  easy: { efforts: 2, rests: false },
  driven: { efforts: 4, rests: true },
  stubborn: { efforts: 4, rests: false },
} as const;
type Habit = keyof typeof HABITS;

interface Tally {
  efforts: number;
  rests: number;
  /** Actions that were left with nothing but fatigue in the way. */
  blocked: number;
  tiredTurns: number;
  turns: number;
  funds: number;
  stuck: string | null;
}

const chores = ({ player }: ConquestState): ConquestAction[] => [
  ...(player.path === 'none' ? [{ type: 'choose_path', path: 'worker' } as const] : []),
  { type: 'work' },
  { type: 'militate', province: player.home },
  { type: 'fundraise' },
];

/** One day: the cards, then chores until the habit says enough or the body does. */
function liveDay(start: ConquestState, habit: Habit, rng: () => number, tally: Tally): ConquestState {
  let state = answerCards(start, rng, () => {});
  const { efforts, rests } = HABITS[habit];
  for (let done = 0; done < efforts && state.actionPoints > 0 && !state.isOver; done++) {
    const open = chores(state).filter((chore) => !conquestActionError(state, chore));
    const order = done % 2 ? open.at(-1) : open[0];
    const isTired = chores(state).some((chore) => conquestActionError(state, chore) === 'needs_energy');
    if (order && !isTired) {
      state = applyConquestMove(state, order);
      tally.efforts++;
    } else if (isTired) {
      const canRest = !worldActionError(state, REST);
      if (!canRest) tally.stuck ??= `turn ${state.turn} with ${energyOf(state)}`;
      if (!rests || !canRest) {
        tally.blocked++;
        break;
      }
      state = applyStoryMove(state, REST);
      tally.rests++;
    }
    state = answerCards(state, rng, () => {});
  }
  tally.turns++;
  if (energyOf(state) < TIRED) tally.tiredTurns++;
  return applyStoryMove(state, { type: 'end_turn' });
}

function live(character: string, habit: Habit, seed: number, turns: number): Tally {
  const tally: Tally = { efforts: 0, rests: 0, blocked: 0, tiredTurns: 0, turns: 0, funds: 0, stuck: null };
  const rng = createRng(seed * 7919);
  let state = createConquestGame(seed, { playerName: 'Lab', home: '14', world: true, character });
  while (tally.turns < turns && !state.isOver) state = liveDay(state, habit, rng, tally);
  tally.funds = state.player.funds;
  return tally;
}

const CIVILIANS = CONQUEST_CHARACTERS.filter(({ group }) => group === 'civilian').map(({ id }) => id);

const total = (
  tallies: readonly Tally[],
  key: 'efforts' | 'rests' | 'blocked' | 'tiredTurns' | 'turns' | 'funds',
) => tallies.reduce((sum, tally) => sum + tally[key], 0);

/** Lives of ordinary people with three habits, to see that fatigue asks for a choice without stopping the game. */
export const energy = scenario({
  question: 'Does fatigue make the player choose, without stopping whoever plays at a normal pace?',
  options: { seeds: 8, turns: 40 },
  run: ({ seeds, turns }) => {
    const lives = (Object.keys(HABITS) as Habit[]).map((habit) => ({
      habit,
      tallies: CIVILIANS.flatMap((character) =>
        Array.from({ length: seeds }, (_, index) => live(character, habit, index + 1, turns)),
      ),
    }));
    const rows = lives.map(({ habit, tallies }) => ({
      habit,
      turns: round(total(tallies, 'turns') / tallies.length),
      'efforts a turn': round(total(tallies, 'efforts') / total(tallies, 'turns'), 2),
      'rests a turn': round(total(tallies, 'rests') / total(tallies, 'turns'), 2),
      'stopped %': round((total(tallies, 'blocked') / total(tallies, 'turns')) * 100),
      'tired turns %': round((total(tallies, 'tiredTurns') / total(tallies, 'turns')) * 100),
      'final funds': round(total(tallies, 'funds') / tallies.length, 0),
    }));
    const [easy, driven, stubborn] = rows as [(typeof rows)[0], (typeof rows)[0], (typeof rows)[0]];
    const stuck = lives.flatMap(({ habit, tallies }) =>
      tallies.flatMap((tally) => (tally.stuck ? [`${habit} ${tally.stuck}`] : [])),
    );
    return {
      rows,
      checks: [
        noneFailed('whoever is too tired to work can always rest', stuck),
        {
          rule: 'two tiring orders a turn never stop anybody',
          ok: easy['stopped %'] === 0 && easy['tired turns %'] < 2,
          detail: `${easy['stopped %']} % stopped, ${easy['tired turns %']} % tired`,
        },
        {
          rule: 'filling every turn with work asks for a rest every 4 to 15 orders',
          ok: within(driven['efforts a turn'] / driven['rests a turn'], 4, 15),
          detail: `one in ${round(driven['efforts a turn'] / driven['rests a turn'])}`,
        },
        {
          rule: 'resting gets more done than stopping when worn out',
          ok: driven['efforts a turn'] > stubborn['efforts a turn'],
          detail: `${driven['efforts a turn']} against ${stubborn['efforts a turn']}`,
        },
      ],
    };
  },
});

function within(value: number, low: number, high: number): boolean {
  return value >= low && value <= high;
}
