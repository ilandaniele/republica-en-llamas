import type { ConquestCard } from '../cards.js';
import { attackInDebate } from './campaign.js';
import { holdInternal, INTERNAL_COST } from './party.js';
import { INTERNAL_EVERY, updatePolitics } from './state.js';

/** Dealt on their own date by `schedule.ts`, never from the shuffled deck. */
const SCHEDULED: Pick<ConquestCard, 'weight' | 'target'> = {
  weight: () => 0,
  target: (state) => state.player.home,
};

export const DEBATE_CARD_IDS = ['debate_economy', 'debate_security', 'debate_corruption'] as const;
export const VOTE_CARD_IDS = ['vote_winner', 'vote_loser', 'vote_blank', 'vote_leaked'] as const;
export const INTERNAL_CARD_ID = 'internal_election';

const DEBATE_CARDS: readonly ConquestCard[] = DEBATE_CARD_IDS.map((id) => ({
  ...SCHEDULED,
  id,
  choices: [{ renown: 2 }, { momentum: 1, renown: 1 }],
  onResolve: (state, choice) => (choice === 0 ? attackInDebate(state) : state),
}));

const VOTE_CARDS: readonly ConquestCard[] = [
  {
    ...SCHEDULED,
    id: 'vote_winner',
    choices: [
      { funds: 15, renown: -2 },
      { support: 3, unrest: -6 },
    ],
  },
  {
    ...SCHEDULED,
    id: 'vote_loser',
    choices: [
      { renown: 4, security: -6 },
      { funds: -8, unrest: -5 },
    ],
  },
  { ...SCHEDULED, id: 'vote_blank', choices: [{ renown: 4, support: -2 }, { renown: -2 }] },
  {
    ...SCHEDULED,
    id: 'vote_leaked',
    choices: [
      { renown: 4, support: -4 },
      { renown: -4, support: -1 },
    ],
  },
];

export const POLITICS_CARDS: readonly ConquestCard[] = [
  ...DEBATE_CARDS,
  ...VOTE_CARDS,
  {
    ...SCHEDULED,
    id: INTERNAL_CARD_ID,
    choices: [{}, { funds: -INTERNAL_COST, support: -2 }],
    onResolve: (state, choice) =>
      choice === 0
        ? holdInternal(state)
        : updatePolitics(state, { internalDue: state.turn + INTERNAL_EVERY }),
  },
];
