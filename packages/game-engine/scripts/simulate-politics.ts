import type { AiPartyId } from '../src/conquest/constants.js';
import { founderBalance, presidenciesByParty } from '../src/conquest/politicsSimulation.js';

const runs = Number(process.argv[2] ?? 200);
const percent = (value: number) => `${Math.round(value * 100)}%`.padStart(5);
const print = (line: string) => process.stdout.write(`${line}\n`);

print(`\nWho wins the AI presidencies of a free career, ${runs} seeds`);
for (const [party, won] of Object.entries(presidenciesByParty(runs)))
  print(`${party.padEnd(14)} ${percent(won)}`);

const ALLIANCES: readonly (readonly AiPartyId[])[] = [[], ['ucr'], ['pj'], ['pj', 'libertarios']];

print(`\nFounding a party and going for the presidency, ${runs} seeds each`);
print(`${'allies'.padEnd(16)} bids won  governed  score`);
for (const allies of ALLIANCES) {
  const { bidsWon, governed, score } = founderBalance(runs, allies);
  const name = (allies.join('+') || 'none').padEnd(16);
  print(`${name}    ${percent(bidsWon)}     ${percent(governed)}   ${String(Math.round(score)).padStart(4)}`);
}
