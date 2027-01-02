import { byText } from '../utils.js';
import {
  CAPITAL,
  MAX_BATTLE_CLASHES,
  MAX_HOSTILE_TROOPS,
  SUPPLIES_PER_BATTLE,
  TROOP_COMMAND,
} from './constants.js';
import { commandedUnits } from './command.js';
import {
  FORCE_RECRUITS,
  combatModifier,
  detach,
  enlistRebels,
  joinForces,
  keepStrongest,
  mainUnit,
  recruit,
} from './forces.js';
import type { Garrison } from './forces.js';
import { pathCommandLimit } from './paths.js';
import { seizePower } from './revolution.js';
import { stepRng, withProvince } from './support.js';
import type {
  BattleResult,
  BattleSide,
  ConquestForce,
  ConquestProvince,
  ConquestState,
  UnitType,
} from './types.js';
import { seatProvince } from './world/atom/state.js';

const HOSTILE: readonly ConquestForce[] = ['rebels', 'foreign'];

/** Forces the game moves on its own; in a civil war the loyal state army fights back too. */
function hostileForces(state: ConquestState): readonly ConquestForce[] {
  return state.player.status === 'resistance' ? [...HOSTILE, 'state'] : HOSTILE;
}

export const DIE_SIDES = 10;

/** Troops lost by the lower side of a clash: one for every three points of difference, at least one. */
export const clashLosses = (difference: number): number => Math.max(1, Math.ceil(Math.abs(difference) / 3));

/**
 * Up to six clashes of d10 + modifier. The higher roll inflicts one loss per three points of
 * difference (at least one); ties go to the defender. Attackers that do not clear the province retreat.
 */
export function resolveBattle(rng: () => number, attacker: BattleSide, defender: BattleSide): BattleResult {
  let attackers = attacker.troops;
  let defenders = defender.troops;
  const clashes: BattleResult['clashes'] = [];
  while (clashes.length < MAX_BATTLE_CLASHES && attackers > 0 && defenders > 0) {
    const attackerRoll = 1 + Math.floor(rng() * DIE_SIDES) + attacker.modifier;
    const defenderRoll = 1 + Math.floor(rng() * DIE_SIDES) + defender.modifier;
    const losses = clashLosses(attackerRoll - defenderRoll);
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

/** Provinces with some force the player commands in wartime, home first. */
export function commandedProvinces(state: ConquestState): string[] {
  if (!state.warMode) return [];
  const { home } = state.player;
  return [home, ...Object.keys(state.provinces).filter((id) => id !== home)].filter(
    (id) => commandedUnits(state, id).length > 0,
  );
}

/**
 * Most troops the player may send in one move: a few as a local official or officer, any number
 * from governor up; office and rank do not add up, the larger one counts.
 */
export function troopCommandLimit(state: ConquestState): number {
  if (state.player.status === 'resistance') return Number.POSITIVE_INFINITY;
  return Math.max(TROOP_COMMAND[state.player.office], pathCommandLimit(state.player));
}

/**
 * Provinces the player's party governs outside the capital: in a country at war, they break away with
 * it. Online, so do the ones under the player's own army, and never those under another's.
 */
export function civilWarStrongholds(state: ConquestState): string[] {
  const { party } = state.player;
  if (!party || !state.warMode) return [];
  const follows = (p: ConquestProvince) => state.held?.[p.id] ?? p.governor === party;
  return Object.values(state.provinces)
    .filter((p) => follows(p) && p.id !== CAPITAL && p.force === 'state')
    .map((p) => p.id);
}

const MIN_UPRISING = 3;
/** Unrest from which rebels find recruits, and below which a loyal army does. */
const ANGRY_UNREST = 50;
const LOYAL_UNREST = 26;
const LEVY_PER_PROVINCE = 4;

/** A province that rises has at least a few rebels under arms. */
export function risingGarrison(province: ConquestProvince): Garrison {
  return recruit(province, Math.max(0, MIN_UPRISING - province.troops), 'rebels');
}

/** The player's party splits the country: its provinces rise against the state and march on the capital. */
export function declareCivilWar(state: ConquestState): ConquestState {
  const seceded = civilWarStrongholds(state).reduce(
    (next, id) => withProvince(next, id, (p) => ({ force: 'resistance', ...risingGarrison(p) })),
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
  const popular = province.force === 'rebels' && province.unrest >= 60 ? 1 : 0;
  return 1 + popular + combatModifier(province, province.id);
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

/**
 * Moves troops between neighbours, of one type or the strongest at hand, fighting when the
 * destination is held by an enemy force.
 */
export function advanceTroops(
  state: ConquestState,
  from: string,
  to: string,
  amount: number,
  unit?: UnitType,
): ConquestState {
  const origin = state.provinces[from]!;
  const target = state.provinces[to]!;
  const [marching, staying] = detach(origin, amount, unit);
  if (origin.force === target.force) {
    return withProvince(
      withProvince(state, from, () => staying),
      to,
      (p) => joinForces(p, marching),
    );
  }
  const [rng, next] = stepRng(state);
  const result = resolveBattle(
    rng,
    {
      troops: amount,
      modifier: attackerModifier(state, origin.force, amount, target.troops) + combatModifier(marching, to),
    },
    { troops: target.troops, modifier: defenderModifier(target) },
  );
  const survivors = keepStrongest(marching, result.attackerLeft);
  let after = withProvince(next, from, () => (result.attackerWon ? staying : joinForces(staying, survivors)));
  after = withProvince(after, to, () =>
    result.attackerWon ? { force: origin.force, ...survivors } : keepStrongest(target, result.defenderLeft),
  );
  if (origin.force === playerForce(state)) {
    after = {
      ...after,
      player: { ...after.player, supplies: Math.max(0, after.player.supplies - SUPPLIES_PER_BATTLE) },
    };
  }
  const column = mainUnit(marching);
  return {
    ...after,
    log: [
      ...after.log,
      {
        turn: state.turn,
        kind: 'battle',
        from,
        to,
        attacker: origin.force,
        won: result.attackerWon,
        ...(column && { unit: column }),
      },
    ],
  };
}

function growHostile(province: ConquestProvince): Garrison {
  return province.troops < MAX_HOSTILE_TROOPS
    ? recruit(province, 1, FORCE_RECRUITS[province.force])
    : keepStrongest(province, MAX_HOSTILE_TROOPS);
}

/** Rebels recruit where people are angry, a loyal army where they are not, and invaders bring their own. */
function findsRecruits({ force, unrest }: ConquestProvince): boolean {
  if (force === 'foreign') return true;
  return force === 'state' ? unrest < LOYAL_UNREST : unrest >= ANGRY_UNREST;
}

export function hostileTurn(state: ConquestState, id: string): ConquestState {
  const province = state.provinces[id]!;
  if (!hostileForces(state).includes(province.force)) return state;
  let next = findsRecruits(province) ? withProvince(state, id, growHostile) : state;
  const attacker = next.provinces[id]!;
  const target = attacker.adjacent
    .map((adjacentId) => next.provinces[adjacentId]!)
    .filter((p) => isEnemy(attacker.force, p.force))
    .sort((a, b) => a.troops - b.troops || byText(a.id, b.id))[0];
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

/** Where the player's rebels gather: home, or Buenos Aires when home is the capital or occupied. */
export function rebelBase(state: ConquestState): string {
  const { player, provinces } = state;
  const home = provinces[player.home]!;
  return home.id !== seatProvince(state) && home.force !== 'foreign' ? home.id : '06';
}

/** An uprising topples the president: the state apparatus joins the new regime and the player resists. */
export function startResistance(state: ConquestState): ConquestState {
  const regime = remapForces(state, { state: 'rebels' });
  const based = withProvince(regime, rebelBase(state), (p) => ({
    force: 'resistance',
    ...risingGarrison(p),
  }));
  return {
    ...based,
    player: { ...based.player, status: 'resistance', office: 'civilian', candidacy: null },
    log: [...based.log, { turn: state.turn, kind: 'uprising' }],
  };
}

/** What the provinces the player's resistance holds give its cause every turn. */
export function collectLevy(state: ConquestState): ConquestState {
  const { player, provinces } = state;
  if (player.status !== 'resistance') return state;
  const isMine = (p: ConquestProvince) => p.force === 'resistance' && state.held?.[p.id] !== false;
  const held = Object.values(provinces).filter(isMine).length;
  return { ...state, player: { ...player, funds: player.funds + held * LEVY_PER_PROVINCE } };
}

/** Checks the resistance win (capital retaken) and loss (no province left) conditions. */
export function settleResistance(state: ConquestState): ConquestState {
  if (state.player.status !== 'resistance') return state;
  if (state.provinces[seatProvince(state)]!.force === 'resistance') {
    const restored = Object.keys(state.provinces).reduce(
      (next, id) => withProvince(next, id, (p) => (p.force === 'state' ? enlistRebels(p) : {})),
      remapForces(state, { rebels: 'state', resistance: 'state' }),
    );
    return seizePower(restored);
  }
  const hasGround = !!state.world?.group?.zones.length;
  if (!hasGround && !Object.values(state.provinces).some((p) => p.force === 'resistance')) {
    return { ...state, player: { ...state.player, status: 'eliminated' }, isOver: true };
  }
  return state;
}

/** A sitting president whose capital falls to rebels loses power to the uprising. */
export function checkUprising(state: ConquestState): ConquestState {
  const { status, office } = state.player;
  if ((!state.warMode && !state.world) || status !== 'active' || office !== 'presidente') return state;
  return state.provinces[seatProvince(state)]!.force === 'rebels' ? startResistance(state) : state;
}
