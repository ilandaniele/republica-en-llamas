import type { CampaignId, ChapterDefinition, ChapterId } from './types.js';

/** What each chapter asks for. A goal is met once: losing the money later does not undo it. */
export const CHAPTERS: Record<ChapterId, ChapterDefinition> = {
  first_steps: { goals: { trip: 1, renown: 12, funds: 50 } },
  known_face: { goals: { party: 1, renown: 40, home: 20 } },
  first_office: { goals: { section: 1, office: 1, funds: 90, home: 35 } },
  big_league: { goals: { office: 3, renown: 80, strongholds: 3 } },

  bills_paid: { goals: { trip: 1, funds: 45, turns: 5 } },
  own_voice: { goals: { ballot: 1, renown: 25, turns: 12 } },
  the_block: { goals: { renown: 50, living: 6, turns: 20 } },
  they_stayed: { goals: { renown: 80, funds: 90, turns: 40 } },

  gather_people: { goals: { group: 1, bands: 2, funds: 85 } },
  mark_ground: { goals: { zones: 2, arms: 3, renown: 35 } },
  face_the_state: { goals: { zones: 4, bands: 4, security: 75 } },
  own_country: { goals: { zones: 6, funds: 180, security: 85 } },
  lord_of_the_map: { goals: { zones: 9, bands: 6, renown: 90 } },

  solid_ground: { goals: { renown: 70, funds: 80, strongholds: 3 } },
  build_party: { goals: { strongholds: 4, allies: 1, renown: 90 } },

  top_brass: { goals: { rank: 4, renown: 45, security: 82 } },
  from_barracks: { goals: { party: 1, funds: 90, office: 1 } },

  fortune: { goals: { rank: 4, funds: 150, renown: 50 } },
  buy_influence: { goals: { party: 1, home: 25, office: 1 } },

  casa_rosada: { goals: { office: 6, approval: 50, laws: 1 } },
  hundred_days: { goals: { approval: 48, laws: 1, techs: 2 } },
  cool_down: { goals: { calm: 19, reserves: 55, techs: 5 } },
  small_table: { goals: { treaties: 5, strongholds: 4, approval: 55 } },
  second_term: { goals: { reelected: 1, techs: 9, funds: 150 } },
  legacy: { goals: { calm: 21, treaties: 7, approval: 60 } },
};

/** The chapters of each campaign, in order. The game goes on after the last one. */
export const CAMPAIGNS: Record<CampaignId, readonly ChapterId[]> = {
  people: ['first_steps', 'known_face', 'first_office', 'big_league', 'casa_rosada'],
  household: ['bills_paid', 'own_voice', 'the_block', 'they_stayed'],
  underworld: ['gather_people', 'mark_ground', 'face_the_state', 'own_country', 'lord_of_the_map'],
  office: ['solid_ground', 'build_party', 'casa_rosada', 'cool_down', 'legacy'],
  uniform: ['top_brass', 'from_barracks', 'big_league', 'casa_rosada', 'legacy'],
  fortune: ['fortune', 'buy_influence', 'big_league', 'casa_rosada', 'legacy'],
  government: ['hundred_days', 'cool_down', 'small_table', 'second_term', 'legacy'],
};

/** Who does not follow the campaign of ordinary people. */
export const CAMPAIGN_OF: Readonly<Record<string, CampaignId>> = {
  family: 'household',
  outlaw: 'underworld',
  kingpin: 'underworld',
  commander: 'underworld',
  governor: 'office',
  deputy: 'office',
  mayor: 'office',
  general: 'uniform',
  commissioner: 'uniform',
  spymaster: 'uniform',
  union_leader: 'fortune',
  tycoon: 'fortune',
};
