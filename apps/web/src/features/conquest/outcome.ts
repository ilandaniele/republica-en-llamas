import type { ConquestState } from '@republica/game-engine';
import { effectChips, provinceName, signed } from './labels.js';
import type { Translate } from './labels.js';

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

/** Everything the player would want to know an order did, in words. */
export function outcomeChips(t: Translate, { before, after }: Outcome): string[] {
  const own = Object.fromEntries(OWN_FIGURES.map((key) => [key, after.player[key] - before.player[key]]));
  const heat = after.player.heat - before.player.heat;
  const { id, support, unrest } = provinceChange(before, after);
  const province = provinceName(id);
  const hasPromotion = after.player.rank > before.player.rank && after.player.path === before.player.path;
  return [
    ...effectChips(t, own),
    ...(heat ? [t('conquest.outcome.heat', { value: signed(heat) })] : []),
    ...(support ? [t('conquest.outcome.support', { value: signed(support), province })] : []),
    ...(unrest ? [t('conquest.outcome.unrest', { value: signed(unrest), province })] : []),
    ...(hasPromotion ? [t('conquest.outcome.rank', { rank: after.player.rank })] : []),
  ];
}
