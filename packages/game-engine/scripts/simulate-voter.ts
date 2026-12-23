import { simulateVoters, VOTER_PLANS } from '../src/conquest/voterSimulation.js';
import { SCENARIO_IDS } from '../src/conquest/simulation.js';

const runs = Number(process.argv[2] ?? 200);

const rows = [undefined, ...SCENARIO_IDS].flatMap((scenarioId) =>
  VOTER_PLANS.map((plan) => ({
    era: scenarioId ?? 'today',
    plan,
    ...simulateVoters(runs, plan, scenarioId),
  })),
);
console.table(rows);
