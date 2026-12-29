export type CampaignId =
  'people' | 'household' | 'underworld' | 'office' | 'uniform' | 'fortune' | 'government';

export type ChapterId =
  | 'first_steps'
  | 'known_face'
  | 'first_office'
  | 'big_league'
  | 'bills_paid'
  | 'own_voice'
  | 'the_block'
  | 'they_stayed'
  | 'gather_people'
  | 'mark_ground'
  | 'face_the_state'
  | 'own_country'
  | 'lord_of_the_map'
  | 'solid_ground'
  | 'build_party'
  | 'top_brass'
  | 'from_barracks'
  | 'fortune'
  | 'buy_influence'
  | 'casa_rosada'
  | 'hundred_days'
  | 'cool_down'
  | 'small_table'
  | 'second_term'
  | 'legacy';

/** What a goal counts. */
export type GoalId =
  | 'trip'
  | 'renown'
  | 'funds'
  | 'security'
  | 'rank'
  | 'party'
  | 'section'
  | 'office'
  | 'home'
  | 'strongholds'
  | 'allies'
  | 'turns'
  | 'ballot'
  | 'living'
  | 'group'
  | 'arms'
  | 'zones'
  | 'bands'
  | 'approval'
  | 'laws'
  | 'techs'
  | 'treaties'
  | 'calm'
  | 'reserves'
  | 'reelected';

export interface ChapterDefinition {
  goals: Partial<Record<GoalId, number>>;
}

/** How far the player is in their campaign. */
export interface CampaignProgress {
  id: CampaignId;
  /** Chapters closed so far. */
  chapter: number;
  /** Goals of the chapter under way already met. */
  met: GoalId[];
}

export interface CampaignGoal {
  id: GoalId;
  target: number;
  /** What the player has now, never above the target once it is met. */
  value: number;
  isMet: boolean;
}
