import { WRECKED_ECONOMY, runPathSimulation, warOutbreaks } from '../src/conquest/pathSimulation.js';
import type { SimulatedStart } from '../src/conquest/pathSimulation.js';
import { uprisingBalance } from '../src/conquest/uprisingSimulation.js';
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

const turn = (value: number | null) => String(value ?? '-').padStart(6);

function printOutbreaks(name: string, start: SimulatedStart) {
  const { rate, first, median } = warOutbreaks(runs, start);
  print(`${name.padEnd(22)} ${percent(rate)}  ${turn(first)}  ${turn(median)}`);
}

const plot = uprisingBalance(runs);
print('\nPlotting an uprising from the first turn, against the plain career');
print(
  `found ${percent(plot.exposed)}  rose ${percent(plot.rose)}  crushed ${percent(plot.crushed)}  won ${percent(plot.won)}  score ${whole(plot.score)} (career ${whole(plot.careerScore)})  better than career ${percent(plot.profits)}`,
);

print('\nWar outbreaks as a civilian');
print(`${'start'.padEnd(22)}  rate   first  median turn`);
printOutbreaks('free career', {});
printOutbreaks('wrecked economy', { economy: WRECKED_ECONOMY });
for (const id of SCENARIO_IDS) printOutbreaks(id, { scenarioId: id });
