import { applyStoryMove } from '../../src/conquest/world/moves.js';
import { commandsUnit } from '../../src/conquest/world/command.js';
import { capitalCell } from '../../src/conquest/world/grid.js';
import { answerCards } from '../../src/conquest/world/simulation.js';
import { reachableCells } from '../../src/conquest/world/movement.js';
import { MAX_UNITS_PER_SIDE } from '../../src/conquest/world/state.js';
import { createRng } from '../../src/utils.js';
import { percentile, round, scenario, timed } from '../scenario.js';
import { crowdedGame } from '../crowdedGame.js';

/** The most the rules allow: four sides with every place taken. */
const FULL = MAX_UNITS_PER_SIDE * 4;
const SIZES = [FULL / 4, FULL / 2, FULL, FULL * 2, FULL * 4];

/** The same country with ever more armies on it, all of them on the march. */
export const crowd = scenario({
  question: 'How many armies fit in a turn before the player has to wait, and what runs out first?',
  options: { turns: 8, budget: 25 },
  run: ({ turns, budget }) => {
    const rows = [FULL, ...SIZES].map((units) => {
      const rng = createRng(units);
      let state = crowdedGame(units);
      const turnMs: number[] = [];
      let [orderMs, orders, reachMs, looks] = [0, 0, 0, 0];
      const provinces = Object.keys(state.provinces);
      for (let turn = 0; turn < turns && !state.isOver; turn++) {
        const mine = state.world!.units.filter((unit) => commandsUnit(state, unit)).slice(0, 20);
        for (const unit of mine) {
          const to = capitalCell(provinces[Math.floor(rng() * provinces.length)]!);
          const now = state.world!.units.find(({ id }) => id === unit.id);
          if (now) {
            reachMs += timed(() => reachableCells(state, now))[1];
            looks++;
          }
          const [next, ms] = timed(() => applyStoryMove(state, { type: 'march_unit', unit: unit.id, to }));
          [state, orderMs, orders] = [next, orderMs + ms, orders + 1];
        }
        state = answerCards(state, rng, () => {});
        const [next, ms] = timed(() => applyStoryMove(state, { type: 'end_turn' }));
        state = next;
        turnMs.push(ms);
      }
      return {
        units,
        'left at the end': state.world!.units.length,
        'turn ms (median)': round(percentile(turnMs, 0.5)),
        'turn ms (worst)': round(Math.max(...turnMs)),
        'order ms': round(orderMs / Math.max(1, orders), 2),
        'reach ms': round(reachMs / Math.max(1, looks), 2),
      };
    });
    rows.shift();
    const cost = (units: number) => rows.find((row) => row.units === units)!['turn ms (median)'];
    return {
      rows,
      checks: [
        {
          rule: `a turn with the ${FULL} armies the rules allow takes under ${budget} ms`,
          ok: cost(FULL) < budget,
          detail: `${cost(FULL)} ms`,
        },
        {
          rule: `there is room to grow: with four times as many it still takes under ${budget * 2} ms`,
          ok: cost(FULL * 4) < budget * 2,
          detail: `${cost(FULL * 4)} ms`,
        },
      ],
    };
  },
});
