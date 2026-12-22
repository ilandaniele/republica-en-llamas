import {
  calculateElectionResult,
  getDebateRound,
  isDebateCard,
  PRESIDENT_LABELS,
  type DebateRound,
  type EventCard,
  type GameState,
} from '@republica/game-engine';
import { translate } from './translate.js';

export interface CardContent {
  title: string;
  body: string;
  details: string[];
  choices: { index: number; text: string }[];
}

const ELECTION_CARD_ID = 'pol_election_result';

const presidentName = (id: string) => PRESIDENT_LABELS[id] ?? id;

function debateContent(state: GameState, card: EventCard, round: DebateRound): CardContent {
  const previous = state.debate?.rounds.at(-1);
  return {
    title: translate(card.titleKey),
    body: translate(card.bodyKey),
    details: [
      translate('debate.round', { round: round.round }),
      ...(previous ? [`${translate('debate.previous')}: ${translate(previous.feedbackKey)}`] : []),
      ...round.exchanges.map(
        ({ speaker, target, textKey }) =>
          `${presidentName(speaker)} → ${presidentName(target)}: «${translate(textKey)}»`,
      ),
      translate('debate.context', {
        inflation: state.economic.inflation.toFixed(1),
        deficit: Math.round(state.economic.publicDeficit),
        credibility: Math.round(state.political.mediaCredibility),
      }),
    ],
    choices: round.replies.map((reply, index) => ({
      index,
      text: translate(reply.textKey, reply.target ? { target: presidentName(reply.target) } : {}),
    })),
  };
}

function electionContent(state: GameState, card: EventCard): CardContent {
  const { won } = calculateElectionResult(state);
  return {
    title: translate(won ? 'election.won' : 'election.lost'),
    body: translate(card.bodyKey),
    details: [],
    choices: [
      { index: won ? 0 : 1, text: translate(won ? 'election.winAction' : 'election.loseAction') },
    ],
  };
}

export function getCardContent(state: GameState, card: EventCard): CardContent {
  const debateRound = isDebateCard(card.id) ? getDebateRound(state) : null;
  if (debateRound) return debateContent(state, card, debateRound);
  if (card.id === ELECTION_CARD_ID) return electionContent(state, card);
  return {
    title: translate(card.titleKey),
    body: translate(card.bodyKey),
    details: [],
    choices: card.choices.map((choice, index) => ({ index, text: translate(choice.textKey) })),
  };
}
