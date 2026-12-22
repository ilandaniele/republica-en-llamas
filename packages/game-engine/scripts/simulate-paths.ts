import {
  SIMULATED_LIVES,
  SIMULATED_PATHS,
  WRECKED_ECONOMY,
  eraScore,
  lifeBalance,
  runPathSimulation,
  warOutbreaks,
} from '../src/conquest/pathSimulation.js';
import type { SimulatedStart } from '../src/conquest/pathSimulation.js';
import { PLOTTERS, uprisingBalance } from '../src/conquest/uprisingSimulation.js';
import { SCENARIO_IDS } from '../src/conquest/simulation.js';

const runs = Number(process.argv[2] ?? 200);
const percent = (value: number) => `${Math.round(value * 100)}%`.padStart(5);
const whole = (value: number) => String(Math.round(value)).padStart(6);
const print = (line: string) => process.stdout.write(`${line}\n`);

print(`\nConquest trades in a free career, ${runs} seeds each, 40 turns`);
print(`${'path'.padEnd(10)}  score   funds  renown   grind  governor+  president  war`);
for (const row of runPathSimulation(runs)) {
  print(
    `${row.path.padEnd(10)} ${whole(row.score)}  ${whole(row.funds)}  ${whole(row.renown)}  ${row.grind.toFixed(1).padStart(6)}  ${percent(row.reachesPower)}      ${percent(row.presides)}     ${percent(row.war)}`,
  );
}

print('\nLives that change trade once, from turn 11');
for (const trades of SIMULATED_LIVES) {
  const { score, renown } = lifeBalance(trades, runs);
  print(`${trades.join(' > ').padEnd(24)} score ${whole(score)}  renown ${whole(renown)}`);
}

const HARD_ERAS = [
  'corralito_2001',
  'hiperinflacion_1989',
  'rodrigazo_1975',
  'libertad_avanza_2023',
] as const;
print('\nMean score of each trade in the hard eras');
print(`${'path'.padEnd(10)} ${HARD_ERAS.map((id) => id.padStart(21)).join('')}`);
for (const path of SIMULATED_PATHS) {
  const scores = HARD_ERAS.map((scenarioId) => eraScore(path, { scenarioId }, runs));
  print(`${path.padEnd(10)} ${scores.map((score) => String(Math.round(score)).padStart(21)).join('')}`);
}

const turn = (value: number | null) => String(value ?? '-').padStart(6);

function printOutbreaks(name: string, start: SimulatedStart) {
  const { rate, first, median } = warOutbreaks(runs, start);
  print(`${name.padEnd(22)} ${percent(rate)}  ${turn(first)}  ${turn(median)}`);
}

const CROWDS: Record<string, SimulatedStart> = { free: {}, calm: { unrest: -15 }, angry: { unrest: 10 } };

print('\nPlotting an uprising, against the plain career on the same seeds');
print('rising games: first battle won, capital taken, career beaten, score (career)');
for (const plotter of Object.keys(PLOTTERS) as (keyof typeof PLOTTERS)[]) {
  for (const [crowd, start] of Object.entries(CROWDS)) {
    const plot = uprisingBalance(plotter, runs, start);
    print(
      `${plotter.padEnd(9)} ${crowd.padEnd(6)} found ${percent(plot.exposed)}  rose ${percent(plot.rose)}  battle ${percent(plot.wonBattle)}  capital ${percent(plot.tookCapital)}  beat career ${percent(plot.beatCareer)}  score ${whole(plot.score)} (${whole(plot.careerScore)})  every game ${whole(plot.planScore)} (${whole(plot.planCareerScore)})`,
    );
  }
}

print('\nWar outbreaks as a civilian');
print(`${'start'.padEnd(22)}  rate   first  median turn`);
printOutbreaks('free career', {});
printOutbreaks('wrecked economy', { economy: WRECKED_ECONOMY });
for (const id of SCENARIO_IDS) printOutbreaks(id, { scenarioId: id });
