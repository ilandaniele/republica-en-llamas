import { runScenarioSimulation } from '../src/conquest/simulation.js';

const runs = Number(process.argv[2] ?? 200);
const percent = (value: number) => `${Math.round(value * 100)}%`.padStart(5);
const print = (line: string) => process.stdout.write(`${line}\n`);

print(`\nConquest scenarios, ${runs} seeds each`);
print(`${'scenario'.padEnd(22)} passive sensible  civilian>=intendente  >=diputado`);
for (const row of runScenarioSimulation(runs)) {
  print(
    `${row.scenarioId.padEnd(22)} ${percent(row.passiveKeeps)}   ${percent(row.sensibleKeeps)}    ${percent(row.civilianIntendente)}              ${percent(row.civilianDiputado)}`,
  );
}
