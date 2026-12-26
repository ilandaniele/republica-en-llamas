import type { EventCard } from '../types.js';

export const POLITICAL_CARDS: EventCard[] = [
  {
    id: 'pol_001',
    category: 'political',
    titleKey: 'event.pol_001.title',
    bodyKey: 'event.pol_001.body',
    weight: 10,
    choices: [
      {
        id: 'pol_001_a',
        textKey: 'event.pol_001.choice_a',
        effects: { popularityDelta: 8, stabilityDelta: -3, mediaCredibilityDelta: 5 },
      },
      {
        id: 'pol_001_b',
        textKey: 'event.pol_001.choice_b',
        effects: { popularityDelta: -5, stabilityDelta: 8, mediaCredibilityDelta: 10 },
      },
      {
        id: 'pol_001_c',
        textKey: 'event.pol_001.choice_c',
        effects: { popularityDelta: 3, stabilityDelta: 5 },
      },
      {
        id: 'pol_001_d',
        textKey: 'event.pol_001.choice_d',
        effects: { popularityDelta: 5, stabilityDelta: 3, mediaCredibilityDelta: 8 },
      },
    ],
  },
  {
    id: 'pol_002',
    category: 'political',
    titleKey: 'event.pol_002.title',
    bodyKey: 'event.pol_002.body',
    weight: 9,
    choices: [
      {
        id: 'pol_002_a',
        textKey: 'event.pol_002.choice_a',
        effects: { popularityDelta: 10, stabilityDelta: 5, deficitDelta: 6 },
      },
      {
        id: 'pol_002_b',
        textKey: 'event.pol_002.choice_b',
        effects: { popularityDelta: -8, stabilityDelta: -5, mediaCredibilityDelta: 8 },
      },
      {
        id: 'pol_002_c',
        textKey: 'event.pol_002.choice_c',
        effects: { stabilityDelta: 5, popularityDelta: 2, deficitDelta: 2 },
      },
      {
        id: 'pol_002_d',
        textKey: 'event.pol_002.choice_d',
        effects: { stabilityDelta: 8, popularityDelta: -5, mediaCredibilityDelta: -3 },
      },
    ],
  },
  {
    id: 'pol_003',
    category: 'political',
    titleKey: 'event.pol_003.title',
    bodyKey: 'event.pol_003.body',
    weight: 8,
    choices: [
      {
        id: 'pol_003_a',
        textKey: 'event.pol_003.choice_a',
        effects: { governmentSeatsDelta: 10, popularityDelta: 5, stabilityDelta: -3 },
      },
      {
        id: 'pol_003_b',
        textKey: 'event.pol_003.choice_b',
        effects: { popularityDelta: -3, mediaCredibilityDelta: 12, stabilityDelta: 5 },
      },
      {
        id: 'pol_003_c',
        textKey: 'event.pol_003.choice_c',
        effects: { governmentSeatsDelta: 5, deficitDelta: 3, popularityDelta: -2 },
      },
      {
        id: 'pol_003_d',
        textKey: 'event.pol_003.choice_d',
        effects: { governmentSeatsDelta: -5, stabilityDelta: 3, mediaCredibilityDelta: 5 },
      },
    ],
  },
  {
    id: 'pol_004',
    category: 'political',
    titleKey: 'event.pol_004.title',
    bodyKey: 'event.pol_004.body',
    weight: 7,
    minTurn: 5,
    choices: [
      {
        id: 'pol_004_a',
        textKey: 'event.pol_004.choice_a',
        effects: { popularityDelta: 12, stabilityDelta: -8, mediaCredibilityDelta: -5 },
      },
      {
        id: 'pol_004_b',
        textKey: 'event.pol_004.choice_b',
        effects: { popularityDelta: -5, stabilityDelta: 5, mediaCredibilityDelta: 8 },
      },
      {
        id: 'pol_004_c',
        textKey: 'event.pol_004.choice_c',
        effects: { lawsPassedDelta: 2, stabilityDelta: 5, popularityDelta: -2 },
        requiresVote: true,
        voteChance: 0.5,
      },
      {
        id: 'pol_004_d',
        textKey: 'event.pol_004.choice_d',
        effects: { popularityDelta: 8, stabilityDelta: 3, lawsPassedDelta: 1, deficitDelta: 2 },
      },
    ],
  },
  {
    id: 'pol_005',
    category: 'political',
    titleKey: 'event.pol_005.title',
    bodyKey: 'event.pol_005.body',
    weight: 8,
    choices: [
      {
        id: 'pol_005_a',
        textKey: 'event.pol_005.choice_a',
        effects: { mediaCredibilityDelta: -20, popularityDelta: 3 },
      },
      {
        id: 'pol_005_b',
        textKey: 'event.pol_005.choice_b',
        effects: { mediaCredibilityDelta: 15, popularityDelta: -10, stabilityDelta: -5 },
      },
      {
        id: 'pol_005_c',
        textKey: 'event.pol_005.choice_c',
        effects: { mediaCredibilityDelta: 10, popularityDelta: 2, deficitDelta: 2 },
      },
      {
        id: 'pol_005_d',
        textKey: 'event.pol_005.choice_d',
        effects: { mediaCredibilityDelta: 5, popularityDelta: 4, stabilityDelta: -2 },
      },
    ],
  },
  {
    id: 'pol_006',
    category: 'political',
    titleKey: 'event.pol_006.title',
    bodyKey: 'event.pol_006.body',
    weight: 9,
    minTurn: 3,
    choices: [
      {
        id: 'pol_006_a',
        textKey: 'event.pol_006.choice_a',
        effects: { popularityDelta: 15, stabilityDelta: 9, inflationDelta: 4, deficitDelta: 5 },
      },
      {
        id: 'pol_006_b',
        textKey: 'event.pol_006.choice_b',
        effects: { popularityDelta: -3, deficitDelta: -3, marketConfidenceDelta: 5 },
      },
      {
        id: 'pol_006_c',
        textKey: 'event.pol_006.choice_c',
        effects: { popularityDelta: 8, deficitDelta: 2, stabilityDelta: 3, inflationDelta: 2 },
      },
      {
        id: 'pol_006_d',
        textKey: 'event.pol_006.choice_d',
        effects: { popularityDelta: 5, deficitDelta: 3, stabilityDelta: 2 },
      },
    ],
  },
  {
    id: 'pol_007',
    category: 'political',
    titleKey: 'event.pol_007.title',
    bodyKey: 'event.pol_007.body',
    weight: 6,
    minTurn: 8,
    choices: [
      {
        id: 'pol_007_a',
        textKey: 'event.pol_007.choice_a',
        effects: {
          mediaCredibilityDelta: 10,
          marketConfidenceDelta: 4,
          stabilityDelta: -5,
          governmentSeatsDelta: -5,
        },
      },
      {
        id: 'pol_007_b',
        textKey: 'event.pol_007.choice_b',
        effects: { popularityDelta: 5, stabilityDelta: 11 },
      },
      {
        id: 'pol_007_c',
        textKey: 'event.pol_007.choice_c',
        effects: { popularityDelta: 3, stabilityDelta: 8, mediaCredibilityDelta: 4 },
      },
      {
        id: 'pol_007_d',
        textKey: 'event.pol_007.choice_d',
        effects: { popularityDelta: 2, stabilityDelta: 6, mediaCredibilityDelta: 5 },
      },
    ],
  },
  {
    id: 'pol_008',
    category: 'political',
    titleKey: 'event.pol_008.title',
    bodyKey: 'event.pol_008.body',
    weight: 10,
    choices: [
      {
        id: 'pol_008_a',
        textKey: 'event.pol_008.choice_a',
        effects: { popularityDelta: 6, stabilityDelta: 4, mediaCredibilityDelta: 3 },
      },
      {
        id: 'pol_008_b',
        textKey: 'event.pol_008.choice_b',
        effects: { mediaCredibilityDelta: 9, stabilityDelta: -2, popularityDelta: -4 },
      },
      {
        id: 'pol_008_c',
        textKey: 'event.pol_008.choice_c',
        effects: { popularityDelta: 5, stabilityDelta: 3, mediaCredibilityDelta: 4 },
      },
      {
        id: 'pol_008_d',
        textKey: 'event.pol_008.choice_d',
        effects: { popularityDelta: 3, stabilityDelta: 5, mediaCredibilityDelta: 5 },
      },
    ],
  },
  {
    id: 'pol_009',
    category: 'political',
    titleKey: 'event.pol_009.title',
    bodyKey: 'event.pol_009.body',
    weight: 7,
    minTurn: 10,
    choices: [
      {
        id: 'pol_009_a',
        textKey: 'event.pol_009.choice_a',
        effects: { lawsPassedDelta: 2, popularityDelta: 8, stabilityDelta: 6 },
        requiresVote: true,
        voteChance: 0.4,
      },
      {
        id: 'pol_009_b',
        textKey: 'event.pol_009.choice_b',
        effects: {
          emergencyDecreeDelta: 1,
          marketConfidenceDelta: 12,
          deficitDelta: -5,
          popularityDelta: -5,
          stabilityDelta: -5,
        },
      },
      {
        id: 'pol_009_c',
        textKey: 'event.pol_009.choice_c',
        effects: { deficitDelta: -3, foreignReservesDelta: 5, marketConfidenceDelta: 8 },
      },
      {
        id: 'pol_009_d',
        textKey: 'event.pol_009.choice_d',
        effects: { popularityDelta: 5, deficitDelta: -2, stabilityDelta: 3 },
      },
    ],
  },
  {
    id: 'pol_010',
    category: 'political',
    titleKey: 'event.pol_010.title',
    bodyKey: 'event.pol_010.body',
    weight: 8,
    choices: [
      {
        id: 'pol_010_a',
        textKey: 'event.pol_010.choice_a',
        effects: { mediaCredibilityDelta: 10, popularityDelta: 5, stabilityDelta: 3 },
      },
      {
        id: 'pol_010_b',
        textKey: 'event.pol_010.choice_b',
        effects: { mediaCredibilityDelta: -8, popularityDelta: -3, stabilityDelta: 8 },
      },
      {
        id: 'pol_010_c',
        textKey: 'event.pol_010.choice_c',
        effects: { popularityDelta: 4, stabilityDelta: 5, mediaCredibilityDelta: 5 },
      },
      {
        id: 'pol_010_d',
        textKey: 'event.pol_010.choice_d',
        effects: { popularityDelta: 5, stabilityDelta: 6, mediaCredibilityDelta: 3 },
      },
    ],
  },
  {
    id: 'pol_011',
    category: 'political',
    titleKey: 'event.pol_011.title',
    bodyKey: 'event.pol_011.body',
    weight: 9,
    minTurn: 6,
    choices: [
      {
        id: 'pol_011_a',
        textKey: 'event.pol_011.choice_a',
        effects: { popularityDelta: 14, stabilityDelta: 5, deficitDelta: 8 },
      },
      {
        id: 'pol_011_b',
        textKey: 'event.pol_011.choice_b',
        effects: { marketConfidenceDelta: 5, gdpGrowthDelta: 0.5, stabilityDelta: 3, popularityDelta: -2 },
      },
      {
        id: 'pol_011_c',
        textKey: 'event.pol_011.choice_c',
        effects: { popularityDelta: 8, stabilityDelta: 5, deficitDelta: 4 },
      },
      {
        id: 'pol_011_d',
        textKey: 'event.pol_011.choice_d',
        effects: { popularityDelta: 6, deficitDelta: 3, marketConfidenceDelta: 3 },
      },
    ],
  },
  {
    id: 'pol_012',
    category: 'political',
    titleKey: 'event.pol_012.title',
    bodyKey: 'event.pol_012.body',
    weight: 6,
    minTurn: 15,
    choices: [
      {
        id: 'pol_012_a',
        textKey: 'event.pol_012.choice_a',
        effects: { popularityDelta: 12, stabilityDelta: 8, marketConfidenceDelta: -4, deficitDelta: 3 },
      },
      {
        id: 'pol_012_b',
        textKey: 'event.pol_012.choice_b',
        effects: { marketConfidenceDelta: 6, gdpGrowthDelta: 0.5, stabilityDelta: 6, popularityDelta: -4 },
      },
      {
        id: 'pol_012_c',
        textKey: 'event.pol_012.choice_c',
        effects: { popularityDelta: 5, stabilityDelta: 4, gdpGrowthDelta: 0.5 },
      },
      {
        id: 'pol_012_d',
        textKey: 'event.pol_012.choice_d',
        effects: { popularityDelta: 4, stabilityDelta: 3, mediaCredibilityDelta: 5 },
      },
    ],
  },
  {
    id: 'pol_013',
    category: 'political',
    titleKey: 'event.pol_013.title',
    bodyKey: 'event.pol_013.body',
    weight: 8,
    choices: [
      {
        id: 'pol_013_a',
        textKey: 'event.pol_013.choice_a',
        effects: { stabilityDelta: 8, mediaCredibilityDelta: 5, popularityDelta: 3 },
      },
      {
        id: 'pol_013_b',
        textKey: 'event.pol_013.choice_b',
        effects: { stabilityDelta: -2, popularityDelta: 10 },
      },
      {
        id: 'pol_013_c',
        textKey: 'event.pol_013.choice_c',
        effects: { stabilityDelta: 5, mediaCredibilityDelta: 8, popularityDelta: 2 },
      },
      {
        id: 'pol_013_d',
        textKey: 'event.pol_013.choice_d',
        effects: { stabilityDelta: 6, popularityDelta: 5, mediaCredibilityDelta: 3 },
      },
    ],
  },
  {
    id: 'pol_014',
    category: 'political',
    titleKey: 'event.pol_014.title',
    bodyKey: 'event.pol_014.body',
    weight: 7,
    minTurn: 12,
    choices: [
      {
        id: 'pol_014_a',
        textKey: 'event.pol_014.choice_a',
        effects: { governmentSeatsDelta: 20, stabilityDelta: -1 },
      },
      {
        id: 'pol_014_b',
        textKey: 'event.pol_014.choice_b',
        effects: { governmentSeatsDelta: -10, popularityDelta: 8, mediaCredibilityDelta: 10 },
      },
      {
        id: 'pol_014_c',
        textKey: 'event.pol_014.choice_c',
        effects: { governmentSeatsDelta: 8, popularityDelta: 3, mediaCredibilityDelta: -2 },
      },
      {
        id: 'pol_014_d',
        textKey: 'event.pol_014.choice_d',
        effects: { governmentSeatsDelta: 3, popularityDelta: 5, mediaCredibilityDelta: 5 },
      },
    ],
  },
  {
    id: 'pol_015',
    category: 'political',
    titleKey: 'event.pol_015.title',
    bodyKey: 'event.pol_015.body',
    weight: 9,
    choices: [
      {
        id: 'pol_015_a',
        textKey: 'event.pol_015.choice_a',
        effects: { popularityDelta: -10, stabilityDelta: 15, mediaCredibilityDelta: 12 },
      },
      {
        id: 'pol_015_b',
        textKey: 'event.pol_015.choice_b',
        effects: { popularityDelta: 8, stabilityDelta: -8, mediaCredibilityDelta: -10 },
      },
      {
        id: 'pol_015_c',
        textKey: 'event.pol_015.choice_c',
        effects: { popularityDelta: 3, stabilityDelta: 5, mediaCredibilityDelta: 8 },
      },
      {
        id: 'pol_015_d',
        textKey: 'event.pol_015.choice_d',
        effects: { popularityDelta: 5, stabilityDelta: 5, mediaCredibilityDelta: 5 },
      },
    ],
  },
  // ─── Congressional mid-term elections ─────────────────────────────────────
  {
    id: 'pol_congressional_elections',
    category: 'political',
    titleKey: 'event.pol_congressional_elections.title',
    bodyKey: 'event.pol_congressional_elections.body',
    weight: 8,
    minTurn: 15,
    maxTurn: 20,
    choices: [
      {
        id: 'pol_congress_el_a',
        textKey: 'event.pol_congressional_elections.choice_a',
        effects: { governmentSeatsDelta: 12, popularityDelta: -5, deficitDelta: 4 },
      },
      {
        id: 'pol_congress_el_b',
        textKey: 'event.pol_congressional_elections.choice_b',
        effects: { governmentSeatsDelta: 6, stabilityDelta: 5, popularityDelta: 2 },
      },
      {
        id: 'pol_congress_el_c',
        textKey: 'event.pol_congressional_elections.choice_c',
        effects: {
          marketConfidenceDelta: 6,
          deficitDelta: -4,
          governmentSeatsDelta: -8,
          popularityDelta: -3,
        },
      },
      {
        id: 'pol_congress_el_d',
        textKey: 'event.pol_congressional_elections.choice_d',
        effects: { governmentSeatsDelta: 8, deficitDelta: 7, popularityDelta: 6 },
      },
    ],
  },
  // ─── Presidential election result (forced draw at turn 40) ────────────────
  {
    id: 'pol_election_result',
    category: 'political',
    titleKey: 'event.pol_election_result.title',
    bodyKey: 'event.pol_election_result.body',
    weight: 1,
    minTurn: 40,
    maxTurn: 40,
    choices: [
      {
        id: 'pol_election_result_win',
        textKey: 'event.pol_election_result.choice_win',
        effects: { popularityDelta: 10, stabilityDelta: 5 },
        instantGameOver: 'term_complete',
      },
      {
        id: 'pol_election_result_lose',
        textKey: 'event.pol_election_result.choice_lose',
        effects: { popularityDelta: -15, stabilityDelta: -10 },
        instantGameOver: 'election_loss',
      },
    ],
  },
  // ─── Presidential election arc ───────────────────────────────────────────
  {
    id: 'pol_election_campaign',
    category: 'political',
    titleKey: 'event.pol_election_campaign.title',
    bodyKey: 'event.pol_election_campaign.body',
    weight: 15,
    minTurn: 36,
    maxTurn: 39,
    choices: [
      {
        id: 'pol_ecampaign_a',
        textKey: 'event.pol_election_campaign.choice_a',
        effects: { popularityDelta: 14, deficitDelta: 5 },
      },
      {
        id: 'pol_ecampaign_b',
        textKey: 'event.pol_election_campaign.choice_b',
        effects: { popularityDelta: 7, stabilityDelta: 6 },
      },
      {
        id: 'pol_ecampaign_c',
        textKey: 'event.pol_election_campaign.choice_c',
        effects: { popularityDelta: 5, mediaCredibilityDelta: 12 },
      },
      {
        id: 'pol_ecampaign_d',
        textKey: 'event.pol_election_campaign.choice_d',
        effects: { popularityDelta: 9, marketConfidenceDelta: 6 },
      },
    ],
  },
];
// ─── Chained consequence cards ────────────────────────────────────────────────
// These cards only surface after specific prior decisions add memory flags.
export const POLITICAL_CHAINED_CARDS: EventCard[] = [
  {
    id: 'pol_chain_001',
    category: 'political',
    titleKey: 'event.pol_chain_001.title',
    bodyKey: 'event.pol_chain_001.body',
    weight: 6,
    minTurn: 3,
    requiredChoice: { cardId: 'char_sind_002', choiceIndexes: [1], minTurnsAfter: 2 },
    requiredFlags: ['sind_confronted'],
    choices: [
      {
        id: 'pol_chain_001_a',
        textKey: 'event.pol_chain_001.choice_a',
        effects: { stabilityDelta: 12, popularityDelta: -5, mediaCredibilityDelta: 6 },
      },
      {
        id: 'pol_chain_001_b',
        textKey: 'event.pol_chain_001.choice_b',
        effects: { stabilityDelta: -8, popularityDelta: 14, deficitDelta: 4 },
      },
      {
        id: 'pol_chain_001_c',
        textKey: 'event.pol_chain_001.choice_c',
        effects: { stabilityDelta: 4, popularityDelta: 5, mediaCredibilityDelta: 8 },
        requiresVote: true,
        voteChance: 0.55,
      },
      {
        id: 'pol_chain_001_d',
        textKey: 'event.pol_chain_001.choice_d',
        effects: { stabilityDelta: 8, popularityDelta: 2, mediaCredibilityDelta: -4 },
      },
    ],
  },
  {
    id: 'pol_chain_002',
    category: 'political',
    titleKey: 'event.pol_chain_002.title',
    bodyKey: 'event.pol_chain_002.body',
    weight: 5,
    minTurn: 5,
    requiredChoice: { cardId: 'char_per_002', choiceIndexes: [0, 1, 2], minTurnsAfter: 2 },
    requiredFlags: ['per_investigated'],
    memoryFlagAdded: 'media_crisis',
    choices: [
      {
        id: 'pol_chain_002_a',
        textKey: 'event.pol_chain_002.choice_a',
        effects: { mediaCredibilityDelta: -18, popularityDelta: 8, stabilityDelta: -3 },
      },
      {
        id: 'pol_chain_002_b',
        textKey: 'event.pol_chain_002.choice_b',
        effects: { mediaCredibilityDelta: 12, popularityDelta: -10, stabilityDelta: 5 },
      },
      {
        id: 'pol_chain_002_c',
        textKey: 'event.pol_chain_002.choice_c',
        effects: { mediaCredibilityDelta: 5, popularityDelta: -2, stabilityDelta: 3 },
      },
      {
        id: 'pol_chain_002_d',
        textKey: 'event.pol_chain_002.choice_d',
        effects: { mediaCredibilityDelta: -6, popularityDelta: 15, stabilityDelta: -6 },
      },
    ],
  },
  {
    id: 'pol_chain_003',
    category: 'political',
    titleKey: 'event.pol_chain_003.title',
    bodyKey: 'event.pol_chain_003.body',
    weight: 5,
    minTurn: 8,
    requiredChoice: { cardId: 'char_emb_002', choiceIndexes: [0, 2, 3], minTurnsAfter: 2 },
    requiredFlags: ['emb_negotiated'],
    choices: [
      {
        id: 'pol_chain_003_a',
        textKey: 'event.pol_chain_003.choice_a',
        effects: { foreignReservesDelta: 8, marketConfidenceDelta: 12, stabilityDelta: 4 },
      },
      {
        id: 'pol_chain_003_b',
        textKey: 'event.pol_chain_003.choice_b',
        effects: { foreignReservesDelta: -6, popularityDelta: 10, deficitDelta: 5 },
      },
      {
        id: 'pol_chain_003_c',
        textKey: 'event.pol_chain_003.choice_c',
        effects: { foreignReservesDelta: 4, marketConfidenceDelta: 5, mediaCredibilityDelta: 6 },
      },
      {
        id: 'pol_chain_003_d',
        textKey: 'event.pol_chain_003.choice_d',
        effects: { foreignReservesDelta: 2, stabilityDelta: 5, popularityDelta: 5 },
        requiresVote: true,
        voteChance: 0.6,
      },
    ],
  },
];
