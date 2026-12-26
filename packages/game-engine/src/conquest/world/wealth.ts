import type { ConquestState } from '../types.js';

/** Funds at which people start to wonder why someone so rich still asks for money. */
const RICH = 80;
/** Funds anyone can keep under the mattress; a bigger fortune costs lawyers, guards and favours. */
const MODEST = 150;
const UPKEEP_SHARE = 0.06;

/** Share of a fundraiser that comes in: everything for someone with little, less and less for a fortune. */
export const donorsWill = ({ world, household, player }: ConquestState): number =>
  world && !household ? RICH / (RICH + Math.max(0, player.funds - RICH / 2)) : 1;

/** What keeping a great fortune takes from it each turn. */
export const fortuneUpkeep = ({ world, player }: ConquestState): number =>
  world ? Math.floor(Math.max(0, player.funds - MODEST) * UPKEEP_SHARE) : 0;
