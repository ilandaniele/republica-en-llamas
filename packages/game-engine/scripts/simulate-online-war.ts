import { runOnlineWarSimulation } from '../src/conquest/multiplayer/simulation.js';
import type { SimulationOptions } from '../src/conquest/multiplayer/simulation.js';
import type { ScenarioId } from '../src/types.js';

const matches = Number(process.argv[2] ?? 600);
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
const print = (line: string) => process.stdout.write(`${line}\n`);

const scenarioIds = process.argv.slice(3) as ScenarioId[];
const eras = [undefined, ...scenarioIds].map((scenarioId) => (scenarioId ? { scenarioId } : {}));
const rooms: SimulationOptions[] = eras.flatMap((era) =>
  [true, false].flatMap((warMode) => [true, false].map((events) => ({ ...era, warMode, events }))),
);

for (const room of rooms) {
  const { warMode, events, scenarioId = 'today' } = room;
  const report = runOnlineWarSimulation(matches, room);
  print(
    `\nOnline ${scenarioId}, ${warMode ? 'war' : 'calm start'}, events ${events ? 'on' : 'off'}: ${report.matches} matches, 2-6 bots, 20 turns`,
  );
  for (const [policy, rate] of Object.entries(report.winRate))
    print(`  win ${policy.padEnd(10)} ${percent(rate)}`);
  print(`  average rounds      ${report.averageRounds.toFixed(1)}`);
  print(`  finished in limit   ${percent(report.finishedInLimit)}`);
  print(`  seats eliminated    ${percent(report.eliminationRate)}`);
  print(`  no winner           ${percent(report.noWinnerRate)}`);
  print(`  hostile win         ${percent(report.hostileWinRate)}`);
  print(`  hostile capital     ${percent(report.hostileCapitalRate)}`);
  print(`  went to war         ${percent(report.warRate)} (round ${report.averageWarRound.toFixed(1)})`);
  print(
    `  risings per match   ${report.risingsPerMatch.toFixed(2)} (held ${percent(report.risingHeldRate)}, took the capital ${percent(report.risingWonRate)})`,
  );
  print(`  seat advantage      ${report.seatAdvantage.map((value) => value.toFixed(2)).join(' ')}`);
}
