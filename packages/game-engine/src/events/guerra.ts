import type { EventCard } from '../types.js';

/**
 * NUCLEAR WAR ARC
 * 3-card chain: the president joins a war → defies a nuclear ultimatum → Buenos Aires is nuked.
 * Each step needs the hawkish choice of the previous one and the war still active, so backing down,
 * negotiating or withdrawing the troops exits the arc safely.
 */
export const GUERRA_CARDS: EventCard[] = [
  // ── Card 1: Generic war join decision (appears in any run at turn 8+) ──────
  {
    id: 'guerra_001',
    category: 'international',
    titleKey: 'event.guerra_001.title',
    bodyKey: 'event.guerra_001.body',
    weight: 12,
    minTurn: 8,
    choices: [
      {
        id: 'guerra_001_a',
        textKey: 'event.guerra_001.choice_a',
        effects: {
          popularityDelta: 12,
          stabilityDelta: 8,
          foreignReservesDelta: -15,
          marketConfidenceDelta: -8,
          world: { warAction: 'start_foreign', relationDeltas: { usa: 10, russia: -10 } },
        },
      },
      {
        id: 'guerra_001_b',
        textKey: 'event.guerra_001.choice_b',
        effects: {
          popularityDelta: -5,
          stabilityDelta: 6,
          mediaCredibilityDelta: 8,
          foreignReservesDelta: 4,
        },
      },
      {
        id: 'guerra_001_c',
        textKey: 'event.guerra_001.choice_c',
        effects: {
          popularityDelta: 5,
          stabilityDelta: 3,
          mediaCredibilityDelta: 6,
          marketConfidenceDelta: 4,
        },
      },
      {
        id: 'guerra_001_d',
        textKey: 'event.guerra_001.choice_d',
        effects: {
          popularityDelta: -2,
          stabilityDelta: 10,
          mediaCredibilityDelta: 4,
          foreignReservesDelta: 2,
        },
      },
    ],
    memoryFlagAdded: 'arg_en_guerra',
  },

  // ── Card 2: Nuclear ultimatum (only after joining the war) ───────────────
  {
    id: 'guerra_002',
    category: 'international',
    titleKey: 'event.guerra_002.title',
    bodyKey: 'event.guerra_002.body',
    weight: 120,
    minTurn: 9,
    requiredChoice: { cardId: 'guerra_001', choiceIndexes: [0] },
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_002_a',
        textKey: 'event.guerra_002.choice_a',
        // Back down — ends the war
        effects: {
          popularityDelta: -15,
          stabilityDelta: 10,
          mediaCredibilityDelta: -5,
          foreignReservesDelta: 8,
          world: { warAction: 'withdraw' },
        },
      },
      {
        id: 'guerra_002_b',
        textKey: 'event.guerra_002.choice_b',
        // Ignore the threat — unlocks the nuke card
        effects: {
          popularityDelta: 18,
          stabilityDelta: -5,
          marketConfidenceDelta: -12,
        },
      },
      {
        id: 'guerra_002_c',
        textKey: 'event.guerra_002.choice_c',
        // Negotiate — exits arc gracefully
        effects: {
          popularityDelta: -6,
          stabilityDelta: 8,
          mediaCredibilityDelta: 10,
          foreignReservesDelta: 5,
        },
      },
      {
        id: 'guerra_002_d',
        textKey: 'event.guerra_002.choice_d',
        // Escalate further — unlocks the nuke card
        effects: {
          popularityDelta: 10,
          stabilityDelta: -12,
          marketConfidenceDelta: -18,
          foreignReservesDelta: -10,
        },
      },
    ],
    memoryFlagAdded: 'ignored_nuke_threat',
  },

  // ── Card 3: Buenos Aires nuked (after defying the ultimatum, while the war lasts) ──
  {
    id: 'guerra_003',
    category: 'crisis',
    titleKey: 'event.guerra_003.title',
    bodyKey: 'event.guerra_003.body',
    weight: 999,
    minTurn: 10,
    requiredChoice: { cardId: 'guerra_002', choiceIndexes: [1, 3] },
    requiredWorld: 'war',
    choices: [
      {
        id: 'guerra_003_a',
        textKey: 'event.guerra_003.choice_a',
        effects: {
          popularityDelta: -100,
          stabilityDelta: -100,
          marketConfidenceDelta: -100,
          foreignReservesDelta: -100,
        },
        instantGameOver: 'nuclear_annihilation',
      },
      {
        id: 'guerra_003_b',
        textKey: 'event.guerra_003.choice_b',
        effects: {
          popularityDelta: -100,
          stabilityDelta: -100,
          marketConfidenceDelta: -100,
          foreignReservesDelta: -100,
        },
        instantGameOver: 'nuclear_annihilation',
      },
    ],
  },
];
