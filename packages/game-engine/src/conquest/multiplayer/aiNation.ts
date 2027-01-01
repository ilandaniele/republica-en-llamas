import { byText } from '../../utils.js';
import { unrestLevel } from '../crisis.js';
import { nationalEconomy } from '../economy.js';
import { crowdUnits, policesProvince } from '../protests.js';
import { REBEL_LEADER_RENOWN } from '../constants.js';
import { inCampaign } from '../politics/campaign.js';
import { risingChance } from '../rising.js';
import { SIGNATURES, strikeTurns } from '../signatures.js';
import { withProvince } from '../support.js';
import type { ConquestState } from '../types.js';
import { CELLS_TO_RISE, CELL_EFFECT, cellsReady, exposureRisk } from '../uprising.js';
import { distancesToCapital } from '../uprisingSimulation.js';
import { rebelBase } from '../war.js';
import type { Candidates } from './ai.js';
import type { ConquestMatchAction } from './types.js';
import { seatView } from './view.js';

type Planner = (view: ConquestState) => ConquestMatchAction[];

const seenBy =
  (plan: Planner): Candidates =>
  (match, seatId) =>
    plan(seatView(match, seatId));

const hottest = (view: ConquestState) =>
  Object.values(view.provinces)
    .filter(({ id }) => policesProvince(view, id))
    .sort((a, b) => b.unrest - a.unrest || byText(a.id, b.id))[0];

/** Rounds on the brink of war a president puts up with before sending troops to the streets. */
const PATIENCE = 2;

/** Steers prices, jobs and the dollar back when one of them runs away, and uses the siege only on the brink. */
export const govern: Candidates = seenBy((view) => {
  const economy = nationalEconomy(view);
  if (!economy || view.player.office !== 'presidente') return [];
  const brink = (view.crisisTurns ?? 0) >= PATIENCE;
  const plan: ConquestMatchAction[] = [];
  if (view.siege ? !view.crisisTurns : brink) plan.push({ type: 'state_of_siege', active: !view.siege });
  if (economy.inflation > 60) plan.push({ type: 'economic_measure', measure: 'raise_rates' });
  if (economy.dollar > 70 && !economy.controls)
    plan.push({ type: 'economic_measure', measure: 'currency_controls' });
  if (economy.unemployment > 13) plan.push({ type: 'economic_measure', measure: 'public_works' });
  return plan;
});

/** Riots are talked down while there is money, and cleared by the police when there is not. */
export const calmStreets: Candidates = seenBy((view) => {
  const province = hottest(view);
  if (!province || !['riot', 'revolt'].includes(unrestLevel(province))) return [];
  const { id } = province;
  const police = crowdUnits(view, id).includes('police');
  return [
    { type: 'handle_protest', province: id, method: 'negotiate' },
    ...(police ? [{ type: 'handle_protest' as const, province: id, method: 'repress' as const }] : []),
  ];
});

const ADS_BUDGET = 40;

/** The last stretch before an election: ads with money to spare, or a rally at home. */
export const rally: Candidates = seenBy((view) => {
  if (!inCampaign(view)) return [];
  const square: ConquestMatchAction = { type: 'rally', province: view.player.home };
  return view.player.funds >= ADS_BUDGET ? [{ type: 'buy_ads' }, square] : [square];
});

const TRADE_BUDGET = 25;
const RISKY_STREAM = 0.35;
const LONG_ENOUGH = 2;

/** The trade's own action at home, when it pays: no new strike to run, and no broadcast likely to flop. */
export const practise: Candidates = seenBy((view) => {
  const { path, funds, home } = view.player;
  if (path === 'union') {
    const { strike } = view.life ?? {};
    return strike && strikeTurns(view) >= LONG_ENOUGH
      ? [{ type: 'signature', province: strike.province }]
      : [];
  }
  const { risk = 0 } = SIGNATURES[path]?.preview(view, home) ?? {};
  return funds >= TRADE_BUDGET && risk <= RISKY_STREAM ? [{ type: 'signature', province: home }] : [];
});

const LEARNED_RANK = 2;

/** Works until the trade is learned; after that, asking for donations pays more. */
export const earn: Candidates = seenBy(({ player: { path, rank } }) => [
  ...(path !== 'none' && path !== 'criminal' && rank < LEARNED_RANK ? [{ type: 'work' as const }] : []),
  { type: 'fundraise' },
]);

/** Odds of taking its province for which a bot plants the cells and rises. */
export const FAIR_ODDS = 0.4;
/** Funds for every cell at once: the fewer rounds they stay hidden, the fewer the police find. */
const PLOT_CHEST = CELLS_TO_RISE * -CELL_EFFECT.funds;
const BEARABLE_RISK = 0.45;
/** Rounds a rising needs to raise an army, besides one for each march to the capital. */
const ROUNDS_TO_ARM = 1;
/** What a round of preparation usually brings: renown on the streets, funds or cells. */
const PREPARED_PER_ROUND = { renown: 6, funds: 20, cells: 2 } as const;
/** Party support at home that militancy can reach before the rising. */
const HOME_WORK = 45;

/** The seat with its cells planted and, if there is still time, its party at work at home. */
function prepared(view: ConquestState, support = 0): ConquestState {
  const party = view.player.party!;
  return withProvince({ ...view, cells: CELLS_TO_RISE }, rebelBase(view), (p) => ({
    support: { ...p.support, [party]: Math.max(support, p.support[party]) },
  }));
}

const isCivilian = ({ player }: ConquestState) =>
  player.status === 'active' && player.office === 'civilian' && !player.candidacy;

/** Rounds a plotter still needs before its cells can come out. */
function timeToRise({ player, cells = 0 }: ConquestState): number {
  const missing = CELLS_TO_RISE - cells;
  const unpaid = Math.max(0, missing * -CELL_EFFECT.funds - player.funds);
  const unknown = Math.max(0, REBEL_LEADER_RENOWN - player.renown);
  const { renown, funds, cells: planted } = PREPARED_PER_ROUND;
  return Math.ceil(unknown / renown + unpaid / funds + missing / planted);
}

/** Rounds a rising needs ahead to reach the capital and pay off. */
const timeToWin = (view: ConquestState) => ROUNDS_TO_ARM + distancesToCapital(view)[rebelBase(view)]!;

/** True while a rising is worth more to a seat than a career: out of office, in time and with these odds. */
export function isPlotting(view: ConquestState, odds: number): boolean {
  if (!isCivilian(view) || (view.turnLimit ?? Infinity) - view.turn < timeToWin(view) + timeToRise(view))
    return false;
  return risingChance(prepared(view, HOME_WORK)) >= odds;
}

const wouldFollow = (view: ConquestState) => risingChance(prepared(view)) >= FAIR_ODDS;

/** Plants cells once the province would follow and rises when they are ready. */
export const plot: Candidates = seenBy((view) => {
  const isRipe = wouldFollow(view);
  if (cellsReady(view)) return isRipe ? [{ type: 'civil_war' }] : [];
  const isSafe = exposureRisk(prepared(view)) <= BEARABLE_RISK;
  const canPay = view.cells || view.player.funds >= PLOT_CHEST;
  return isRipe && isSafe && canPay ? [{ type: 'organize_cell' }] : [];
});

/** A bot whose moment passed sends its cells home. */
export const standDown: Candidates = seenBy(({ cells }) => (cells ? [{ type: 'disband_cells' }] : []));

/** Works in the open for a rising: a name and militants at home until the province would follow, then money. */
export const prepareRising: Candidates = seenBy((view) => {
  const isKnown = view.player.renown >= REBEL_LEADER_RENOWN;
  return isKnown && wouldFollow(view)
    ? [{ type: 'fundraise' }]
    : [{ type: 'militate', province: rebelBase(view) }];
});
