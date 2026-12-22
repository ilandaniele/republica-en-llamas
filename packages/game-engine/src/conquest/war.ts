import {
  CAPITAL,
  MAX_BATTLE_CLASHES,
  MAX_HOSTILE_TROOPS,
  SUPPLIES_PER_BATTLE,
  TROOP_COMMAND,
} from './constants.js';
import { pathCommandLimit, pathCommandedProvinces } from './paths.js';
import { stepRng, withProvince } from './support.js';
import type { BattleResult, BattleSide, ConquestForce, ConquestProvince, ConquestState } from './types.js';

const HOSTILE: readonly ConquestForce[] = ['rebels', 'foreign'];

/** Forces the game moves on its own; in a civil war the loyal state army fights back too. */
function hostileForces(state: ConquestState): readonly ConquestForce[] {
  return state.player.status === 'resistance' ? [...HOSTILE, 'state'] : HOSTILE;
}

/**
 * Up to six clashes of d10 + modifier. The higher roll inflicts one loss per three points of
 * difference (at least one); ties go to the defender. Attackers that do not clear the province retreat.
 */
export function resolveBattle(rng: () => number, attacker: BattleSide, defender: BattleSide): BattleResult {
  let attackers = attacker.troops;
  let defenders = defender.troops;
  const clashes: BattleResult['clashes'] = [];
  while (clashes.length < MAX_BATTLE_CLASHES && attackers > 0 && defenders > 0) {
    const attackerRoll = 1 + Math.floor(rng() * 10) + attacker.modifier;
    const defenderRoll = 1 + Math.floor(rng() * 10) + defender.modifier;
    const losses = Math.max(1, Math.ceil(Math.abs(attackerRoll - defenderRoll) / 3));
    if (attackerRoll > defenderRoll) defenders = Math.max(0, defenders - losses);
    else attackers = Math.max(0, attackers - losses);
    clashes.push({ attackerRoll, defenderRoll });
  }
  return {
    attackerLeft: attackers,
    defenderLeft: defenders,
    clashes,
    attackerWon: defenders === 0 && attackers > 0,
  };
}

export function playerForce(state: ConquestState): ConquestForce | null {
  if (state.player.status === 'resistance') return 'resistance';
  if (state.player.status !== 'active') return null;
  return troopCommandLimit(state) > 0 ? 'state' : null;
}

function officeCommandedProvinces(state: ConquestState): string[] {
  const { status, office, home } = state.player;
  const all = Object.values(state.provinces);
  if (status === 'resistance') return all.filter((p) => p.force === 'resistance').map((p) => p.id);
  if (status !== 'active') return [];
  if (office === 'presidente') return all.filter((p) => p.force === 'state').map((p) => p.id);
  if (TROOP_COMMAND[office] > 0 && state.provinces[home]!.force === 'state') return [home];
  return [];
}

/** Provinces whose troops the player commands through office or a military or police rank. */
export function commandedProvinces(state: ConquestState): string[] {
  if (!state.warMode) return [];
  const byOffice = officeCommandedProvinces(state);
  return [...byOffice, ...pathCommandedProvinces(state).filter((id) => !byOffice.includes(id))];
}

/**
 * Most troops the player may send in one move: a few as a local official or officer, any number
 * from governor up; office and rank do not add up, the larger one counts.
 */
export function troopCommandLimit(state: ConquestState): number {
  if (state.player.status === 'resistance') return Number.POSITIVE_INFINITY;
  return Math.max(TROOP_COMMAND[state.player.office], pathCommandLimit(state.player));
}

/** Provinces the player's party governs outside the capital: the ones that break away in a civil war. */
export function civilWarStrongholds(state: ConquestState): string[] {
  const { party } = state.player;
  if (!party) return [];
  return Object.values(state.provinces)
    .filter((p) => p.governor === party && p.id !== CAPITAL && p.force === 'state')
    .map((p) => p.id);
}

/** The player's party splits the country: its provinces rise against the state and march on the capital. */
export function declareCivilWar(state: ConquestState): ConquestState {
  const seceded = civilWarStrongholds(state).reduce(
    (next, id) => withProvince(next, id, (p) => ({ force: 'resistance', troops: Math.max(3, p.troops) })),
    state,
  );
  return {
    ...seceded,
    player: { ...seceded.player, status: 'resistance', candidacy: null },
    log: [...seceded.log, { turn: state.turn, kind: 'civil_war' }],
  };
}

function isEnemy(attacker: ConquestForce, defender: ConquestForce): boolean {
  if (attacker === defender) return false;
  if (attacker === 'foreign') return true;
  if (attacker === 'rebels') return defender !== 'foreign';
  return true;
}

export function defenderModifier(province: ConquestProvince): number {
  return 1 + (province.force === 'rebels' && province.unrest >= 60 ? 1 : 0);
}

function attackerModifier(
  state: ConquestState,
  force: ConquestForce,
  troops: number,
  defenders: number,
): number {
  const supplies = force === playerForce(state) ? Math.floor(state.player.supplies / 25) : 0;
  return supplies + (troops > defenders * 2 ? 1 : 0);
}

/** Moves troops between neighbours, fighting when the destination is held by an enemy force. */
export function advanceTroops(state: ConquestState, from: string, to: string, amount: number): ConquestState {
  const origin = state.provinces[from]!;
  const target = state.provinces[to]!;
  if (origin.force === target.force) {
    const moved = withProvince(state, from, (p) => ({ troops: p.troops - amount }));
    return withProvince(moved, to, (p) => ({ troops: p.troops + amount }));
  }
  const [rng, next] = stepRng(state);
  const result = resolveBattle(
    rng,
    { troops: amount, modifier: attackerModifier(state, origin.force, amount, target.troops) },
    { troops: target.troops, modifier: defenderModifier(target) },
  );
  let after = withProvince(next, from, (p) => ({
    troops: p.troops - amount + (result.attackerWon ? 0 : result.attackerLeft),
  }));
  after = withProvince(after, to, () =>
    result.attackerWon
      ? { force: origin.force, troops: result.attackerLeft }
      : { troops: result.defenderLeft },
  );
  if (origin.force === playerForce(state)) {
    after = {
      ...after,
      player: { ...after.player, supplies: Math.max(0, after.player.supplies - SUPPLIES_PER_BATTLE) },
    };
  }
  return {
    ...after,
    log: [
      ...after.log,
      { turn: state.turn, kind: 'battle', from, to, attacker: origin.force, won: result.attackerWon },
    ],
  };
}

export function hostileTurn(state: ConquestState, id: string): ConquestState {
  const province = state.provinces[id]!;
  if (!hostileForces(state).includes(province.force)) return state;
  const grows = province.force === 'foreign' || province.unrest >= 50;
  let next = grows
    ? withProvince(state, id, (p) => ({ troops: Math.min(MAX_HOSTILE_TROOPS, p.troops + 1) }))
    : state;
  const attacker = next.provinces[id]!;
  const target = attacker.adjacent
    .map((adjacentId) => next.provinces[adjacentId]!)
    .filter((p) => isEnemy(attacker.force, p.force))
    .sort((a, b) => a.troops - b.troops || a.id.localeCompare(b.id))[0];
  if (attacker.troops >= 4 && target && attacker.troops > target.troops + 1) {
    next = advanceTroops(next, id, target.id, attacker.troops - 1);
  }
  return next;
}

/** Rebel and foreign forces recruit and strike their weakest enemy neighbour. */
export function runHostileForces(state: ConquestState): ConquestState {
  const hostileIds = Object.values(state.provinces)
    .filter((p) => hostileForces(state).includes(p.force))
    .map((p) => p.id)
    .sort();
  return hostileIds.reduce(hostileTurn, state);
}

function remapForces(
  state: ConquestState,
  mapping: Partial<Record<ConquestForce, ConquestForce>>,
): ConquestState {
  const provinces = Object.fromEntries(
    Object.entries(state.provinces).map(([id, p]) => [id, { ...p, force: mapping[p.force] ?? p.force }]),
  );
  return { ...state, provinces };
}

/** An uprising topples the president: the state apparatus joins the new regime and the player resists. */
export function startResistance(state: ConquestState): ConquestState {
  const home = state.provinces[state.player.home]!;
  const baseId = home.id !== CAPITAL && home.force !== 'foreign' ? home.id : '06';
  const regime = remapForces(state, { state: 'rebels' });
  const based = withProvince(regime, baseId, (p) => ({ force: 'resistance', troops: Math.max(3, p.troops) }));
  return {
    ...based,
    player: { ...based.player, status: 'resistance', office: 'civilian', candidacy: null },
    log: [...based.log, { turn: state.turn, kind: 'uprising' }],
  };
}

/** Checks the resistance win (capital retaken) and loss (no province left) conditions. */
export function settleResistance(state: ConquestState): ConquestState {
  if (state.player.status !== 'resistance') return state;
  if (state.provinces[CAPITAL]!.force === 'resistance') {
    const restored = remapForces(state, { rebels: 'state', resistance: 'state' });
    return {
      ...restored,
      player: { ...restored.player, status: 'active', office: 'presidente' },
      log: [...restored.log, { turn: state.turn, kind: 'restored' }],
    };
  }
  if (!Object.values(state.provinces).some((p) => p.force === 'resistance')) {
    return { ...state, player: { ...state.player, status: 'eliminated' }, isOver: true };
  }
  return state;
}

/** A sitting president whose capital falls to rebels loses power to the uprising. */
export function checkUprising(state: ConquestState): ConquestState {
  const { status, office } = state.player;
  if (!state.warMode || status !== 'active' || office !== 'presidente') return state;
  return state.provinces[CAPITAL]!.force === 'rebels' ? startResistance(state) : state;
}
