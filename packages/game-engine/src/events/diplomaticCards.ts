import type { EventCard } from '../types.js';
import { meetsWorldCondition, type WorldCondition, type WorldState } from '../world/index.js';
import { WORLD_NEIGHBOR_CARDS } from './worldNeighbors.js';
import { WORLD_WAR_EXTRA_CARDS } from './worldWarExtra.js';

type DiplomaticCard = EventCard & { requiredWorld: WorldCondition };

const RELATION_PREFIXES = ['ally:', 'hostile:', 'deal:'];

function isDiplomatic(card: EventCard): card is DiplomaticCard {
  return RELATION_PREFIXES.some((prefix) => card.requiredWorld?.startsWith(prefix));
}

const DIPLOMATIC_CARDS = [...WORLD_NEIGHBOR_CARDS, ...WORLD_WAR_EXTRA_CARDS].filter(isDiplomatic);

export interface DiplomaticCardStatus {
  card: DiplomaticCard;
  unlocked: boolean;
}

export function diplomaticCardStatus(world: WorldState): DiplomaticCardStatus[] {
  return DIPLOMATIC_CARDS.map((card) => ({ card, unlocked: meetsWorldCondition(world, card.requiredWorld) }));
}
