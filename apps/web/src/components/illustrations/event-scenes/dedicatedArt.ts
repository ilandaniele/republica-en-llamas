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

/** Cards that tell the same story as an era card of the living game, and share its picture. */
const SHARED_SCENES: Partial<Record<string, string>> = {
  hist_infame_001: 'era_unemployed_camp',
  hist_infame_002: 'era_meat_pact',
  hist_infame_003: 'scenario_yrigoyen_1930',
  hist_justicia_001: 'era_first_bonus',
  hist_justicia_002: 'era_new_trains',
  hist_justicia_003: 'era_black_bread',
  hist_desarrollo_001: 'era_oil_rush',
  hist_desarrollo_002: 'era_lay_or_free',
  hist_desarrollo_003: 'era_blank_vote',
  hist_regreso_001: 'scenario_peron_1973',
  hist_regreso_002: 'era_price_pact',
  hist_regreso_003: 'era_factory_vote',
};

const sceneFor = (card: (typeof ALL_CARDS)[number]): [string, DedicatedArt] => [
  card.id,
  {
    scene: SHARED_SCENES[card.id] ?? `event_${card.id}`,
    category: card.category,
    effect: CATEGORY_EFFECT[card.category],
  },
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
