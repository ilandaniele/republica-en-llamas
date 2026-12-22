import { AI_PARTIES } from '../src/conquest/constants.js';
import type { AiPartyId } from '../src/conquest/constants.js';
import { SCENARIO_IDS } from '../src/conquest/simulation.js';
import { founderBalance, presidenciesByParty } from '../src/conquest/politicsSimulation.js';

const runs = Number(process.argv[2] ?? 200);
const percent = (value: number) => `${Math.round(value * 100)}%`.padStart(5);
const print = (line: string) => process.stdout.write(`${line}\n`);

print(`\nWho wins the AI presidencies, ${runs} seeds each`);
print(`${'era'.padEnd(22)} ${AI_PARTIES.map((party) => party.slice(0, 5).padStart(5)).join(' ')}`);
for (const scenarioId of [undefined, ...SCENARIO_IDS]) {
  const won = presidenciesByParty(runs, 1, scenarioId);
  print(
    `${(scenarioId ?? 'free career').padEnd(22)} ${AI_PARTIES.map((party) => percent(won[party])).join(' ')}`,
  );
}

const ALLIANCES: readonly (readonly AiPartyId[])[] = [[], ['ucr'], ['pj'], ['pj', 'libertarios']];

print(`\nFounding a party and going for the presidency, ${runs} seeds each`);
print(`${'allies'.padEnd(16)} bids won  governed  score`);
for (const allies of ALLIANCES) {
  const { bidsWon, governed, score } = founderBalance(runs, allies);
  const name = (allies.join('+') || 'none').padEnd(16);
  print(`${name}    ${percent(bidsWon)}     ${percent(governed)}   ${String(Math.round(score)).padStart(4)}`);
}
