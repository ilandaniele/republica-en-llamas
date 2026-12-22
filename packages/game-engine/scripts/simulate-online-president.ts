import { runPresidentSimulation } from '../src/conquest/multiplayer/presidentSimulation.js';
import { CONQUEST_SCENARIOS } from '../src/conquest/scenarios.js';
import type { ScenarioId } from '../src/types.js';

const matches = Number(process.argv[2] ?? 200);
const asked = process.argv.slice(3) as ScenarioId[];
const scenarioIds = asked.length ? asked : (Object.keys(CONQUEST_SCENARIOS) as ScenarioId[]);
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
const print = (line: string) => process.stdout.write(`${line}\n`);

for (const warMode of [false, true])
  for (const events of [true, false]) {
    print(
      `\n${warMode ? 'War' : 'Calm start'}, events ${events ? 'on' : 'off'}: ${matches} matches per era, 4 bots`,
    );
    for (const scenarioId of scenarioIds) {
      const report = runPresidentSimulation(matches, scenarioId, { warMode, events });
      print(
        `  ${scenarioId.padEnd(22)} president wins ${percent(report.winRate).padStart(6)} (alone ${percent(report.soleWinRate).padStart(6)}), points ${report.score.toFixed(0)} against ${report.rivalScore.toFixed(0)}`,
      );
    }
  }
