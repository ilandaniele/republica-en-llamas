import { runOnlineWarSimulation } from '../src/conquest/multiplayer/simulation.js';

const matches = Number(process.argv[2] ?? 600);
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
const print = (line: string) => process.stdout.write(`${line}\n`);

for (const events of [true, false]) {
  const report = runOnlineWarSimulation(matches, { warMode: true, events });
  print(`\nOnline war, events ${events ? 'on' : 'off'}: ${report.matches} matches, 2-6 bots, 20 turns`);
  for (const [policy, rate] of Object.entries(report.winRate))
    print(`  win ${policy.padEnd(10)} ${percent(rate)}`);
  print(`  average rounds      ${report.averageRounds.toFixed(1)}`);
  print(`  finished in limit   ${percent(report.finishedInLimit)}`);
  print(`  seats eliminated    ${percent(report.eliminationRate)}`);
  print(`  no winner           ${percent(report.noWinnerRate)}`);
  print(`  hostile win         ${percent(report.hostileWinRate)}`);
  print(`  hostile capital     ${percent(report.hostileCapitalRate)}`);
  print(`  seat advantage      ${report.seatAdvantage.map((value) => value.toFixed(2)).join(' ')}`);
}
