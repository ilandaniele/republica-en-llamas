import { MAX_BATTLE_CLASHES } from './constants.js';
import type { BattleSide } from './types.js';
import { DIE_SIDES, clashLosses } from './war.js';

/** Chance of each result of one clash: positive losses are the defender's, negative the attacker's. */
function clashResults(edge: number): Map<number, number> {
  const results = new Map<number, number>();
  for (let attacker = 1; attacker <= DIE_SIDES; attacker += 1) {
    for (let defender = 1; defender <= DIE_SIDES; defender += 1) {
      const lead = attacker + edge - defender;
      const losses = lead > 0 ? clashLosses(lead) : -clashLosses(lead);
      results.set(losses, (results.get(losses) ?? 0) + 1 / DIE_SIDES ** 2);
    }
  }
  return results;
}

/** Exact chance that the attacker clears the defender in one battle. */
export function winChance(attacker: BattleSide, defender: BattleSide): number {
  const results = clashResults(attacker.modifier - defender.modifier);
  const fight = (attackers: number, defenders: number, clashes: number): number => {
    if (defenders <= 0) return 1;
    if (attackers <= 0 || clashes === 0) return 0;
    let chance = 0;
    for (const [losses, share] of results)
      chance +=
        share *
        (losses > 0
          ? fight(attackers, defenders - losses, clashes - 1)
          : fight(attackers + losses, defenders, clashes - 1));
    return chance;
  };
  return attacker.troops > 0 ? fight(attacker.troops, defender.troops, MAX_BATTLE_CLASHES) : 0;
}
