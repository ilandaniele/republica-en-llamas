import { WRECKED_ECONOMY, runPathSimulation, warRate } from '../src/conquest/pathSimulation.js';
import { SCENARIO_IDS } from '../src/conquest/simulation.js';

const runs = Number(process.argv[2] ?? 200);
const percent = (value: number) => `${Math.round(value * 100)}%`.padStart(5);
const whole = (value: number) => String(Math.round(value)).padStart(6);
const print = (line: string) => process.stdout.write(`${line}\n`);

print(`\nConquest trades in a free career, ${runs} seeds each, 40 turns`);
print(`${'path'.padEnd(10)}  score   funds  renown   grind  governor+  war`);
for (const row of runPathSimulation(runs)) {
  print(
    `${row.path.padEnd(10)} ${whole(row.score)}  ${whole(row.funds)}  ${whole(row.renown)}  ${row.grind.toFixed(1).padStart(6)}  ${percent(row.reachesPower)}     ${percent(row.war)}`,
  );
}

print('\nWar outbreaks as a civilian');
print(`${'free career'.padEnd(22)} ${percent(warRate(runs))}`);
print(`${'wrecked economy'.padEnd(22)} ${percent(warRate(runs, { economy: WRECKED_ECONOMY }))}`);
for (const id of SCENARIO_IDS) print(`${id.padEnd(22)} ${percent(warRate(runs, { scenarioId: id }))}`);
