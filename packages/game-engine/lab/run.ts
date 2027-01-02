import { print, report } from './report.js';
import type { Options, Scenario } from './scenario.js';
import { abroad } from './scenarios/abroad.js';
import { battle } from './scenarios/battle.js';
import { crowd } from './scenarios/crowd.js';
import { energy } from './scenarios/energy.js';
import { lives } from './scenarios/lives.js';
import { orders } from './scenarios/orders.js';

const SCENARIOS: Record<string, Scenario> = { lives, orders, crowd, battle, abroad, energy };
const USAGE = `npm run lab -- [${Object.keys(SCENARIOS).join(' | ')} | all] [--set option=number]`;

function readOptions(args: readonly string[]): Options {
  const pairs = args.flatMap((arg, index) => (args[index - 1] === '--set' ? [arg.split('=')] : []));
  return Object.fromEntries(pairs.map(([name, value]) => [name, Number(value)]));
}

/** Runs one scenario, prints its table and its checks, and tells how many failed. */
function judge(name: string, changes: Options): number {
  const { question, options, run } = SCENARIOS[name]!;
  const known = Object.fromEntries(Object.entries(changes).filter(([option]) => option in options));
  const chosen = { ...options, ...known };
  const title = `${name}: ${question}\n  ${Object.entries(chosen)
    .map(([option, value]) => `${option}=${value}`)
    .join(' ')}`;
  const { rows, checks } = run(chosen);
  return report(title, rows, checks);
}

const [wanted = 'all', ...rest] = process.argv.slice(2);
const names = wanted === 'all' ? Object.keys(SCENARIOS) : [wanted];
if (names.some((name) => !(name in SCENARIOS))) {
  print(USAGE);
  process.exitCode = 2;
} else {
  const failed = names.reduce((sum, name) => sum + judge(name, readOptions(rest)), 0);
  print(failed ? `\n${failed} checks failed` : '\nevery check holds');
  process.exitCode = failed ? 1 : 0;
}
