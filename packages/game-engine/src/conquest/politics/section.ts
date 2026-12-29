import { clamp } from '../../utils.js';
import { careerStage, chairsSection, foundedOwnParty } from '../elections.js';
import { shiftCareer } from '../paths.js';
import type { ConquestActionError } from '../rules.js';
import { shiftSupport, stepRng, withProvince } from '../support.js';
import type { ConquestState } from '../types.js';
import { localFigure } from './figures.js';
import { logPolitics, updatePolitics } from './state.js';

export const SECTION_COST = 5;
/** Turns the members wait before voting again after turning the player down. */
const SECTION_REST = 2;
const WON_RENOWN = 4;
const WON_SUPPORT = 2;

/** An established party only puts on its lists whoever chairs their local section, or already held a seat. */
export function needsSection(state: ConquestState): boolean {
  const { party } = state.player;
  if (!state.politics || !party || foundedOwnParty(state)) return false;
  return careerStage(state.player) === 0 && !chairsSection(state);
}

/** The first turn the members of the player's section vote again. */
export function sectionReadyAt({ politics, player }: ConquestState): number {
  const section = politics?.section;
  return section && section.party === player.party ? section.readyAt : 0;
}

/** Chance of winning the section: a known name, in a place where the party is strong. */
export function sectionChance({ player, provinces }: ConquestState): number {
  const support = player.party ? provinces[player.home]!.support[player.party] : 0;
  return clamp(0.35 + player.renown / 100 + support / 200, 0.35, 0.95);
}

export function sectionError(state: ConquestState): ConquestActionError | null {
  const { status, funds } = state.player;
  if (status !== 'active' || state.world?.outlaw) return 'not_active';
  if (chairsSection(state)) return 'chairs_section';
  if (state.turn < sectionReadyAt(state)) return 'section_cooldown';
  return funds < SECTION_COST ? 'needs_funds' : null;
}

/** The members of the local section choose who chairs it. */
export function contestSection(state: ConquestState): ConquestState {
  const party = state.player.party!;
  const [rng, next] = stepRng(state);
  const rival = localFigure(rng());
  const won = rng() < sectionChance(state);
  const player = shiftCareer(next.player, { funds: -SECTION_COST, renown: won ? WON_RENOWN : 0 });
  const voted = updatePolitics(
    { ...next, player },
    { section: { party, chairs: won, readyAt: state.turn + SECTION_REST } },
  );
  const cheered = won
    ? withProvince(voted, player.home, (p) => ({ support: shiftSupport(p.support, party, WON_SUPPORT) }))
    : voted;
  return logPolitics(cheered, { kind: 'section', rival, won });
}
