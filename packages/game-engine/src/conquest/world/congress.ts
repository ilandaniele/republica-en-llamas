import { AI_PARTIES } from '../constants.js';
import type { AiPartyId } from '../constants.js';
import { shiftNation } from '../economy.js';
import { currentGovernment } from '../politics/government.js';
import { holdsPresidency } from '../presidency.js';
import { nationalShare, stepRng } from '../support.js';
import type { ConquestPartyId, ConquestState } from '../types.js';
import { changeTies, nationOf } from './nations.js';
import { setOfficialFaith } from './faith.js';
import { logWorld, updateWorld } from './state.js';
import type { BillDefinition, Chamber, Faith, VoteCount } from './types.js';

type Lean = Record<AiPartyId, number>;
const lean = (
  libertarios: number,
  pj: number,
  ucr: number,
  pro: number,
  izquierda: number,
  provinciales: number,
): Lean => ({ libertarios, pj, ucr, pro, izquierda, provinciales });

/** The government's agenda, whichever party runs it. */
export const BILLS: readonly BillDefinition[] = [
  {
    id: 'privatizations',
    lean: lean(2, -2, -0.5, 1.5, -2, 0),
    effect: { deficit: -3, markets: 5, unemployment: 0.6, unrest: 2 },
  },
  {
    id: 'labor_reform',
    lean: lean(2, -1.5, 0, 1.5, -2, 0),
    effect: { unemployment: -0.7, markets: 3, unrest: 3 },
  },
  {
    id: 'tax_cut',
    lean: lean(2, -0.5, 0.5, 1.5, -1.5, 0.5),
    effect: { deficit: 2, dollar: -1.5, unrest: -1 },
  },
  { id: 'wealth_tax', lean: lean(-2, 1.5, 0, -2, 2, 0), effect: { deficit: -3, markets: -4, unrest: -1 } },
  {
    id: 'pension_rise',
    lean: lean(-1.5, 1.5, 1, -0.5, 2, 0.5),
    effect: { deficit: 2, inflation: 0.8, unrest: -3 },
  },
  {
    id: 'education_fund',
    lean: lean(-1, 1, 2, 0, 2, 0.5),
    effect: { deficit: 1.5, unrest: -2, unemployment: -0.2 },
  },
  { id: 'police_powers', lean: lean(1.5, 0, 0, 2, -2, 0.5), effect: { unrest: -2, approval: 1 } },
  {
    id: 'mining_code',
    lean: lean(1.5, 0.5, 0, 1, -2, 1),
    effect: { dollar: -2, unemployment: -0.4, unrest: 1.5 },
  },
  {
    id: 'zero_deficit',
    lean: lean(2, -1.5, 0, 1.5, -2, -0.5),
    effect: { deficit: -4, inflation: -1.5, unrest: 3 },
  },
  { id: 'provinces_fund', lean: lean(-1, 1, 1, 0, 0, 2), effect: { deficit: 2, unrest: -2.5 } },
  {
    id: 'defense_fund',
    lean: lean(1, 0.5, 0, 1, -2, 0.5),
    effect: { deficit: 1.5, unrest: 0.5, markets: 1 },
  },
  {
    id: 'housing_plan',
    lean: lean(-1.5, 1.5, 0.5, 0, 1.5, 1),
    effect: { deficit: 2, unemployment: -0.6, unrest: -2 },
  },
];
/** Bills about a country or a faith, sent only by an event or the president's own hand. */
export const TREATY_BILLS = ['free_trade', 'defense_pact', 'foreign_loan'] as const;
export const FAITH_BILL = 'official_faith';
export type TreatyBill = (typeof TREATY_BILLS)[number];

const ALL_BILLS: readonly string[] = [...BILLS.map(({ id }) => id), ...TREATY_BILLS, FAITH_BILL];
export const isBill = (value: unknown): value is string => ALL_BILLS.includes(value as string);

export interface Motion {
  bill: string;
  nation?: string;
  faith?: Faith;
}

const TREATY_LEAN: Record<'west' | 'east' | 'south', Lean> = {
  west: lean(2, 0, 1, 2, -1.5, 0.5),
  east: lean(-1, 1.5, 0, -0.5, 1, 0.5),
  south: lean(0.5, 1, 1, 0.5, 0.5, 1),
};
const LOAN_LEAN = lean(1, -1, 0, 1, -2, 0);
const FAITH_LEAN = lean(-0.5, -0.5, -1.5, -0.5, -2, 0.5);

function leanOf({ bill, nation }: Motion): Lean {
  if (bill === FAITH_BILL) return FAITH_LEAN;
  if (bill === 'foreign_loan') return LOAN_LEAN;
  if (nation) return TREATY_LEAN[nationOf(nation).lean];
  return BILLS.find(({ id }) => id === bill)!.lean;
}

export const CHAMBER_SEATS: Record<Chamber, number> = { diputados: 257, senado: 72 };

/** Seats of every party, in proportion to its votes across the country; the same for all when no province votes. */
export function chamberSeats(
  state: ConquestState,
  chamber: Chamber,
): Partial<Record<ConquestPartyId, number>> {
  const parties: ConquestPartyId[] =
    state.player.party === 'player' ? [...AI_PARTIES, 'player'] : [...AI_PARTIES];
  const total = CHAMBER_SEATS[chamber];
  const counted = parties.map((party) => ({ party, share: nationalShare(state, (p) => p.support[party]) }));
  const isCountryLost = counted.every(({ share }) => share <= 0);
  const shares = isCountryLost ? parties.map((party) => ({ party, share: 1 })) : counted;
  const votes = shares.reduce((sum, { share }) => sum + share, 0);
  const quotas = shares.map(({ party, share }) => ({ party, quota: (share / votes) * total }));
  const seats = new Map(quotas.map(({ party, quota }) => [party, Math.floor(quota)]));
  const spare = total - [...seats.values()].reduce((sum, count) => sum + count, 0);
  [...quotas]
    .sort((a, b) => (b.quota % 1) - (a.quota % 1))
    .slice(0, spare)
    .forEach(({ party }) => seats.set(party, seats.get(party)! + 1));
  return Object.fromEntries(seats);
}

/** Votes a party's bench would give a bill, from 0 to 1, before anyone changes their mind. */
export function benchWill(state: ConquestState, motion: Motion, party: ConquestPartyId, pull = 0): number {
  const government = currentGovernment(state)?.party ?? null;
  const isAlly = holdsPresidency(state) && state.player.allies.includes(party);
  const loyalty = party === government ? 2 : isAlly ? 1.1 : -1;
  const belief = party === 'player' ? 0 : leanOf(motion)[party];
  return 1 / (1 + Math.exp(-(belief * 0.9 + loyalty + pull)));
}

export interface Lobby {
  /** Pushes every bench towards the bill, or away from it. */
  everyone?: number;
  /** Pushes the player's own bench. */
  own?: number;
}

const ABSENT_SHARE = 0.04;
/** What an AI government gives away to the other benches for its own agenda. */
const BARGAIN = 0.15;
const MOOD = 0.7;

/** Counts a chamber: every bench decides by its ideas, its loyalty, the lobbying and the mood of the day. */
export function countVotes(
  state: ConquestState,
  motion: Motion,
  { everyone = 0, own = 0 }: Lobby = {},
): [ConquestState, VoteCount] {
  const [rng, next] = stepRng(state);
  const chamber = state.world!.chamber ?? 'diputados';
  const isAgenda = !holdsPresidency(state) && BILLS.some(({ id }) => id === motion.bill);
  const bargain = isAgenda ? BARGAIN : 0;
  const blocs = Object.entries(chamberSeats(state, chamber)).map(([id, seats]) => {
    const party = id as ConquestPartyId;
    const pull = everyone + bargain + (party === state.player.party ? own : 0) + (rng() - 0.5) * 2 * MOOD;
    const away = Math.round(seats * ABSENT_SHARE * rng() * 2);
    const yes = Math.round((seats - away) * benchWill(state, motion, party, pull));
    return { party, yes, no: seats - away - yes, away };
  });
  const yes = blocs.reduce((sum, bloc) => sum + bloc.yes, 0);
  const no = blocs.reduce((sum, bloc) => sum + bloc.no, 0);
  return [next, { turn: state.turn, ...motion, chamber, blocs, yes, no, passed: yes > no }];
}

const TREATY_OF = { free_trade: 'trade', defense_pact: 'defense', foreign_loan: 'loan' } as const;
const isTreaty = (bill: string): bill is TreatyBill => (TREATY_BILLS as readonly string[]).includes(bill);

function enactTreaty(state: ConquestState, bill: TreatyBill, nation: string): ConquestState {
  const { power, lean: side } = nationOf(nation);
  const signed = changeTies(state, nation, ({ relation, treaties }) => ({
    relation: relation + 12,
    treaties: [...new Set([...treaties, TREATY_OF[bill]])],
  }));
  if (bill === 'free_trade')
    return shiftNation(signed, { dollar: -power / 4, markets: power / 2, unemployment: 0.2 });
  if (bill === 'foreign_loan')
    return shiftNation(signed, { reserves: power, dollar: -power / 2, deficit: 1 });
  const rival = side === 'west' ? 'cn' : side === 'east' ? 'us' : null;
  return rival && rival !== nation
    ? changeTies(signed, rival, ({ relation }) => ({ relation: relation - 10 }))
    : signed;
}

function enact(state: ConquestState, { bill, nation, faith }: Motion): ConquestState {
  if (bill === FAITH_BILL && faith) return setOfficialFaith(state, faith === 'none' ? null : faith);
  if (isTreaty(bill) && nation) return enactTreaty(state, bill, nation);
  return shiftNation(state, BILLS.find(({ id }) => id === bill)!.effect);
}

/** Takes a bill to the floor and, if it passes, puts it to work. */
export function voteBill(state: ConquestState, motion: Motion, lobby?: Lobby): ConquestState {
  const [counted, vote] = countVotes(state, motion, lobby);
  const { yes, no, passed } = vote;
  const voted = updateWorld(counted, { vote });
  const news = motion.nation
    ? passed
      ? 'treaty_signed'
      : 'treaty_rejected'
    : passed
      ? 'bill_passed'
      : 'bill_rejected';
  const told = logWorld(voted, news, { ...motion, yes, no });
  return passed ? enact(told, motion) : told;
}

/** How much a government cares about winning the vote next to its own ideas. */
const VOTES_MATTER = 12;

/** The bill an AI government cares about the most and could pass, leaving out the last one voted. */
export function nextBill(state: ConquestState, luck: number): string {
  const party = currentGovernment(state)?.party;
  const last = state.world!.vote?.bill;
  const seats = Object.entries(chamberSeats(state, 'diputados')) as [ConquestPartyId, number][];
  const support = (bill: string) =>
    seats.reduce((sum, [bench, count]) => sum + count * benchWill(state, { bill }, bench), 0) /
    CHAMBER_SEATS.diputados;
  const wanted = BILLS.filter(({ id }) => id !== last)
    .map(({ id, lean: by }) => ({
      id,
      will: (party && party !== 'player' ? by[party] : 0) + support(id) * VOTES_MATTER,
    }))
    .sort((a, b) => b.will - a.will)
    .slice(0, 4);
  return wanted[Math.floor(luck * wanted.length)]!.id;
}
