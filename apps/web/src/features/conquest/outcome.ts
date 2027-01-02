import { energyOf } from '@republica/game-engine';
import type { ConquestState, NationalEffect } from '@republica/game-engine';
import { effectMarks, nationMarks, provinceName, signed } from './labels.js';
import type { EffectMark, Translate } from './labels.js';

/** What an order changed, ready to be read; `take` changes with every order. */
export interface Outcome {
  before: ConquestState;
  after: ConquestState;
  take: number;
}

const OWN_FIGURES = ['funds', 'renown', 'security'] as const;

/** The province whose support or unrest moved the most, if any did. */
function provinceChange(before: ConquestState, after: ConquestState) {
  const { party } = after.player;
  const changes = Object.values(after.provinces).map(({ id, support, unrest }) => {
    const old = before.provinces[id]!;
    return {
      id,
      support: party ? Math.round(support[party] - old.support[party]) : 0,
      unrest: Math.round(unrest - old.unrest),
    };
  });
  const size = ({ support, unrest }: (typeof changes)[number]) => Math.abs(support) + Math.abs(unrest);
  return changes.reduce((most, change) => (size(change) > size(most) ? change : most));
}

/** What a presidential decision did to the country; nothing for whoever does not govern it. */
function nationalChange(before: ConquestState, after: ConquestState): NationalEffect {
  const old = before.presidency?.game;
  const now = after.presidency?.game;
  if (!old || !now) return {};
  return {
    approval: Math.round(now.political.popularity - old.political.popularity),
    inflation: Math.round(now.economic.inflation - old.economic.inflation),
    markets: Math.round(now.economic.marketConfidence - old.economic.marketConfidence),
    reserves: Math.round(now.economic.foreignReserves - old.economic.foreignReserves),
    deficit: Math.round(now.economic.publicDeficit - old.economic.publicDeficit),
  };
}

const mark = (text: string, isGood: boolean): EffectMark => ({ text, tone: isGood ? 'good' : 'bad' });

/** How the vote in the party's local section went, when the order was to hold one. */
function sectionMark(t: Translate, { before, after }: Outcome): EffectMark[] {
  const vote = after.log.slice(before.log.length).find((entry) => entry.kind === 'section');
  if (vote?.kind !== 'section') return [];
  return [mark(t(`conquest.career.section${vote.won ? 'Won' : 'Lost'}`), vote.won)];
}

/** Everything the player would want to know an order did, in words. */
export function outcomeMarks(t: Translate, outcome: Outcome): EffectMark[] {
  const { before, after } = outcome;
  const own = Object.fromEntries(OWN_FIGURES.map((key) => [key, after.player[key] - before.player[key]]));
  const energy = energyOf(after) - energyOf(before);
  const heat = after.player.heat - before.player.heat;
  const { id, support, unrest } = provinceChange(before, after);
  const province = provinceName(id);
  const hasPromotion = after.player.rank > before.player.rank && after.player.path === before.player.path;
  return [
    ...sectionMark(t, outcome),
    ...effectMarks(t, { ...own, energy }),
    ...nationMarks(t, nationalChange(before, after)),
    ...(heat ? [mark(t('conquest.outcome.heat', { value: signed(heat) }), heat < 0)] : []),
    ...(support
      ? [mark(t('conquest.outcome.support', { value: signed(support), province }), support > 0)]
      : []),
    ...(unrest ? [mark(t('conquest.outcome.unrest', { value: signed(unrest), province }), unrest < 0)] : []),
    ...(hasPromotion ? [mark(t('conquest.outcome.rank', { rank: after.player.rank }), true)] : []),
  ];
}
