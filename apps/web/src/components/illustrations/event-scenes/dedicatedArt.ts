import { ALL_CARDS } from '@republica/game-engine';
import type { CardCategory } from '@republica/game-engine';
import { EVENT_ART } from './eventArt.js';

type DedicatedArt = (typeof EVENT_ART)[string];

const CATEGORY_EFFECT: Record<CardCategory, DedicatedArt['effect']> = {
  political: 'flash',
  economic: 'signal',
  social: 'smoke',
  international: 'signal',
  crisis: 'embers',
};

const isHistoricalCard = (id: string) => /^hist_[a-z]+_\d+$/.test(id);

const sceneFor = (card: (typeof ALL_CARDS)[number]): [string, DedicatedArt] => [
  card.id,
  { scene: `event_${card.id}`, category: card.category, effect: CATEGORY_EFFECT[card.category] },
];

/** One scene per historical-scenario card, named `event_<card id>`; specs live in `art/historical-art-pack.json`. */
export const HISTORICAL_ART: Record<string, DedicatedArt> = Object.fromEntries(
  ALL_CARDS.filter((card) => isHistoricalCard(card.id)).map(sceneFor),
);

/** One scene per crisis card without hand-made art; specs live in `art/crisis-art-pack.json`. */
export const CRISIS_ART: Record<string, DedicatedArt> = Object.fromEntries(
  ALL_CARDS.filter(
    (card) => card.category === 'crisis' && !isHistoricalCard(card.id) && !(card.id in EVENT_ART),
  ).map(sceneFor),
);

export const DEDICATED_ART: Record<string, DedicatedArt> = { ...CRISIS_ART, ...EVENT_ART, ...HISTORICAL_ART };
