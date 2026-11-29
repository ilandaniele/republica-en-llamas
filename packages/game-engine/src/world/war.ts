import type { GameState } from '../types.js';
import { clamp } from '../utils.js';
import { WAR_FRONTS } from './constants.js';
import { nudge, withWorld } from './nudge.js';
import type { WarAction, WarFront, WarState, WorldState } from './types.js';

export function createWar(front: WarFront): WarState {
  return { front, ...WAR_FRONTS[front], progress: 0, soldiersDead: 0, soldiersInjured: 0, turnsActive: 0 };
}

export function applyWarAction(
  world: WorldState,
  action: WarAction | undefined,
  troopsDelta = 0,
): WorldState {
  if (action === 'withdraw') return world.war ? { ...world, war: null, warOutcome: 'withdrawal' } : world;
  const started =
    action && !world.war
      ? { ...world, war: createWar(action === 'start_malvinas' ? 'malvinas' : 'foreign') }
      : world;
  if (!started.war || troopsDelta === 0) return started;
  return { ...started, war: { ...started.war, troops: clamp(started.war.troops + troopsDelta, 0, 100) } };
}

export function shiftWarProgress(world: WorldState, delta = 0): WorldState {
  if (!world.war || delta === 0) return world;
  return { ...world, war: { ...world.war, progress: clamp(world.war.progress + delta, -100, 100) } };
}

function finishWar(state: GameState, outcome: 'victory' | 'defeat'): GameState {
  const s = withWorld(state, { war: null, warOutcome: outcome });
  return outcome === 'victory'
    ? nudge(s, { popularity: 15, stability: 5, media: 5 })
    : nudge(s, { popularity: -20, stability: -15, media: -10 });
}

export function tickWar(state: GameState, rng: () => number): GameState {
  const world = state.world!;
  const war = world.war;
  if (!war) return state;

  const advantage = (war.troops - war.enemyStrength) / Math.max(war.enemyStrength, 1);
  const progress = clamp(war.progress + clamp(advantage * 18 + (rng() - 0.5) * 10, -20, 20), -100, 100);
  const intensity = 0.6 + rng() * 0.8;
  const dead = Math.round(war.troops * 4 * intensity * (1 + war.enemyStrength / (war.troops + 1)) * 0.5);
  const injured = dead * 3;
  const next: WarState = {
    ...war,
    progress,
    soldiersDead: war.soldiersDead + dead,
    soldiersInjured: war.soldiersInjured + injured,
    turnsActive: war.turnsActive + 1,
  };
  const casualties = {
    ...world.casualties,
    warDead: world.casualties.warDead + dead,
    injured: world.casualties.injured + injured,
  };
  const s = nudge(withWorld(state, { war: next, casualties }), {
    popularity: next.turnsActive <= 3 ? 2 : -Math.min(3, dead / 150),
    deficit: war.troops * 0.03,
    reserves: -war.troops * 0.02,
  });
  if (progress >= 100) return finishWar(s, 'victory');
  if (progress <= -100) return finishWar(s, 'defeat');
  return s;
}
