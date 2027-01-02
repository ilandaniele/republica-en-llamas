import { attackCell, attackOdds } from '../../src/conquest/world/battle.js';
import { FIELD_UNITS, UNIT_PROFILES } from '../../src/conquest/world/units.js';
import type { FieldUnit, FieldUnitType } from '../../src/conquest/world/types.js';
import { noneFailed, round, scenario } from '../scenario.js';
import { duel } from '../crowdedGame.js';

/** Every land unit against every other, fought to the end many times, against what the map promises. */
export const battle = scenario({
  question: 'Do battles end, match the odds shown and reward the stronger side?',
  options: { fights: 60, tolerance: 1.2 },
  run: ({ fights, tolerance }) => {
    const ground = FIELD_UNITS.filter((type) => UNIT_PROFILES[type].domain === 'land');
    const endless: string[] = [];
    const misleading: string[] = [];
    const rows = ground.map((type) => {
      let [won, blows, all] = [0, 0, 0];
      for (const rival of ground) {
        let [dealt, expected, first] = [0, 0, 0];
        for (let fight = 0; fight < fights; fight++) {
          const result = fightOut(type, rival, fight);
          if (!result) {
            endless.push(`${type} against ${rival}`);
            break;
          }
          won += Number(result.hasWon);
          blows += result.blows;
          dealt += result.dealt;
          expected += result.expected;
          first++;
          all++;
        }
        const gap = Math.abs(dealt - expected) / Math.max(1, first);
        if (gap > tolerance) misleading.push(`${type} against ${rival} off by ${round(gap)}`);
      }
      return { attacker: type, 'wins %': round((won / all) * 100, 0), 'blows to finish': round(blows / all) };
    });
    return {
      rows,
      checks: [
        noneFailed('every fight ends within 40 blows', endless),
        noneFailed(`the damage shown is within ${tolerance} of the damage dealt`, misleading),
      ],
    };
  },
});

function fightOut(type: FieldUnitType, rival: FieldUnitType, seed: number) {
  let state = duel(type, rival, seed);
  const [attacker, defender] = state.world!.units as [FieldUnit, FieldUnit];
  const expected = Math.min(attackOdds(state, attacker, defender.cell)?.dealt ?? 0, defender.strength);
  let dealt = 0;
  for (let blow = 1; blow <= 40; blow++) {
    const striker = state.world!.units.find(({ id }) => id === (blow % 2 ? attacker.id : defender.id))!;
    const target = state.world!.units.find(({ id }) => id !== striker.id)!;
    state = attackCell(state, striker.id, target.cell);
    const left = state.world!.units;
    if (blow === 1) dealt = defender.strength - (left.find(({ id }) => id === defender.id)?.strength ?? 0);
    if (left.length < 2) return { hasWon: left[0]?.id === attacker.id, blows: blow, dealt, expected };
  }
  return null;
}
