import type { EventCard } from '../types.js';
import { meetsWorldCondition, type WorldCondition, type WorldState } from '../world/index.js';
import { WORLD_NEIGHBOR_CARDS } from './worldNeighbors.js';
import { WORLD_WAR_EXTRA_CARDS } from './worldWarExtra.js';

type GatedCard = EventCard & { requiredWorld: WorldCondition };

const RELATION_PREFIXES = ['ally:', 'hostile:', 'deal:'];
const WAR_CONDITIONS: WorldCondition[] = ['war', 'noWar'];

function isGated(card: EventCard): card is GatedCard {
  return card.requiredWorld !== undefined;
}

const GATED_CARDS = [...WORLD_NEIGHBOR_CARDS, ...WORLD_WAR_EXTRA_CARDS].filter(isGated);
const DIPLOMATIC_CARDS = GATED_CARDS.filter((card) =>
  RELATION_PREFIXES.some((prefix) => card.requiredWorld.startsWith(prefix)),
);
const WAR_CARDS = GATED_CARDS.filter((card) => WAR_CONDITIONS.includes(card.requiredWorld));

export interface WorldCardStatus {
  card: GatedCard;
  unlocked: boolean;
}

function statusOf(cards: GatedCard[], world: WorldState): WorldCardStatus[] {
  return cards.map((card) => ({ card, unlocked: meetsWorldCondition(world, card.requiredWorld) }));
}

export function diplomaticCardStatus(world: WorldState): WorldCardStatus[] {
  return statusOf(DIPLOMATIC_CARDS, world);
}

export function warCardStatus(world: WorldState): WorldCardStatus[] {
  return statusOf(WAR_CARDS, world);
}
