import { CARD_REGISTRY, NEWS_CARD_PREFIX } from '@republica/game-engine';
import type { EventCard } from '@republica/game-engine';
import { selectScene } from '../../components/illustrations/event-scenes/selectScene.js';

export interface CardScene {
  scene: string;
  category: EventCard['category'];
}

const scene = (name: string, category: CardScene['category']): CardScene => ({ scene: name, category });

/** The classic illustration and colour of every card written for Conquest. */
export const CARD_SCENES: Record<string, CardScene> = {
  protest: scene('event_arg_008', 'social'),
  donor: scene('event_eco_002', 'economic'),
  scandal: scene('pol_scandal', 'political'),
  media: scene('event_char_per_001', 'political'),
  union: scene('soc_strike', 'social'),
  flood: scene('soc_flood', 'crisis'),
  defector: scene('event_char_sind_001', 'political'),
  harvest: scene('scenario_commodity_boom', 'economic'),
  threat: scene('event_soc_006', 'crisis'),
  rebellion: scene('soc_unrest', 'crisis'),
  incursion: scene('event_int_003', 'international'),
  coup: scene('event_hist_rod_003', 'crisis'),
  student_march: scene('event_law_003', 'social'),
  union_assembly: scene('event_pol_006', 'social'),
  club_board: scene('pol_election', 'social'),
  radio_interview: scene('event_char_per_001', 'political'),
  soup_kitchen: scene('scenario_austerity', 'social'),
  viral_clip: scene('event_life_pop_001', 'social'),
  council_gossip: scene('pol_congress', 'political'),
  folk_festival: scene('event_cri_hyper_010', 'social'),
  arrest: scene('event_hist_pand_001', 'crisis'),
  promotion: scene('event_cri_social_002', 'political'),
  big_deal: scene('event_life_res_001', 'economic'),
  refugees: scene('event_soc_007', 'international'),
  foreign_aid: scene('int_aid', 'international'),
  debate_economy: scene('event_soc_003', 'political'),
  debate_security: scene('event_soc_006', 'political'),
  debate_corruption: scene('pol_scandal', 'political'),
  vote_winner: scene('event_life_stab_001', 'political'),
  vote_loser: scene('event_hist_cepo_001', 'political'),
  vote_blank: scene('pol_election', 'political'),
  vote_leaked: scene('event_arg_006', 'political'),
  internal_election: scene('event_pol_003', 'political'),
  doctor_outbreak: scene('soc_health', 'crisis'),
  doctor_walkout: scene('event_soc_004', 'social'),
  doctor_director: scene('soc_health', 'political'),
  teacher_wages: scene('event_soc_002', 'social'),
  teacher_roof: scene('event_soc_002', 'social'),
  teacher_alumni: scene('event_session_law_004', 'political'),
  union_envelope: scene('event_pol_001', 'political'),
  union_rival_list: scene('event_char_sind_003', 'political'),
  union_general_strike: scene('event_new_007', 'social'),
  press_folder: scene('event_scn_007', 'political'),
  press_advertising: scene('event_soc_005', 'political'),
  press_lawsuit: scene('event_new_004', 'political'),
  sport_injury: scene('arg_mundial', 'social'),
  sport_sponsor: scene('event_eco_002', 'economic'),
  sport_school: scene('soc_housing', 'social'),
  stream_challenge: scene('event_char_per_001', 'social'),
  stream_old_posts: scene('event_scn_006', 'political'),
  stream_fundraiser: scene('soc_flood', 'social'),
  worker_layoffs: scene('event_hist_rod_002', 'social'),
  worker_overtime: scene('eco_automation', 'economic'),
  worker_delegate: scene('event_pol_006', 'social'),
  business_inspection: scene('event_cri_hyper_009', 'economic'),
  business_container: scene('int_trade', 'economic'),
  business_chamber: scene('event_cri_social_003', 'economic'),
  military_flood: scene('soc_flood', 'crisis'),
  military_rations: scene('event_hist_mal_003', 'crisis'),
  military_parade: scene('event_life_pop_001', 'political'),
  police_collection: scene('pol_scandal', 'crisis'),
  police_patrol_car: scene('event_hist_pand_001', 'crisis'),
  police_derby: scene('arg_mundial', 'social'),
  spy_own_file: scene('event_scn_006', 'political'),
  spy_briefcase: scene('event_eco_002', 'economic'),
  spy_wiretap: scene('event_arg_006', 'political'),
  crime_turf: scene('event_arg_001', 'crisis'),
  crime_witness: scene('event_soc_006', 'crisis'),
  crime_free_zone: scene('event_life_res_001', 'crisis'),
  era_concert_raid: scene('event_scn_005', 'crisis'),
  era_banned_committee: scene('event_arg_006', 'political'),
  era_ballot_boxes: scene('event_cri_legis_002', 'political'),
  era_price_tags: scene('event_cri_hyper_004', 'economic'),
  era_payday_run: scene('scenario_hyperinflation', 'economic'),
  era_looting: scene('event_cri_hyper_006', 'crisis'),
  era_pots_and_pans: scene('event_hist_corral_002', 'social'),
  era_barter_club: scene('event_cri_hyper_010', 'economic'),
  era_provincial_scrip: scene('event_cri_hyper_005', 'economic'),
  era_token: scene('event_eco_007', 'economic'),
  era_fake_video: scene('eco_cyberattack', 'political'),
  era_riders: scene('scenario_pandemia_2020', 'social'),
};

const UNKNOWN_CARD = scene('pol_congress', 'political');

/** National news keep the picture of the classic card they come from. */
function newsScene(cardId: string): CardScene | null {
  if (!cardId.startsWith(NEWS_CARD_PREFIX)) return null;
  const card = CARD_REGISTRY.get(cardId.slice(NEWS_CARD_PREFIX.length));
  return card ? scene(selectScene(card.category, card.id, null), card.category) : null;
}

export const cardScene = (cardId: string): CardScene =>
  CARD_SCENES[cardId] ?? newsScene(cardId) ?? UNKNOWN_CARD;
