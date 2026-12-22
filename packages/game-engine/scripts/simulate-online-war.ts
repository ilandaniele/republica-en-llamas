import { runOnlineWarSimulation } from '../src/conquest/multiplayer/simulation.js';

const matches = Number(process.argv[2] ?? 600);
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
const print = (line: string) => process.stdout.write(`${line}\n`);

const rooms = [true, false].flatMap((warMode) => [true, false].map((events) => ({ warMode, events })));

for (const { warMode, events } of rooms) {
  const report = runOnlineWarSimulation(matches, { warMode, events });
  print(
    `\nOnline ${warMode ? 'war' : 'calm start'}, events ${events ? 'on' : 'off'}: ${report.matches} matches, 2-6 bots, 20 turns`,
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
  print(`  seat advantage      ${report.seatAdvantage.map((value) => value.toFixed(2)).join(' ')}`);
}
