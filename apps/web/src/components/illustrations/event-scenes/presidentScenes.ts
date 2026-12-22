import manifest from '../../../assets/image-manifest.json';
import { PRESIDENT_EXPANSION_ART } from '@republica/game-engine';
import { politicianFor } from '../portraits/portraits.js';
import { PRESIDENT_STORY_ART } from './presidentStoryArt.js';
import { topicScene } from './topicArt.js';

export { PRESIDENT_SCENE_IDS } from './presidentIds.js';
export const PRESIDENT_CONTEXTS = ['office', 'congress', 'press', 'diplomacy', 'crisis'] as const;
export type PresidentContext = (typeof PRESIDENT_CONTEXTS)[number];

const BASE_CONTEXTS: Record<string, PresidentContext> = {
  pol_congress: 'congress',
  pol_veto: 'office',
  pol_scandal: 'press',
  arg_congreso_ley: 'congress',
  arg_fmi_negocio: 'diplomacy',
  int_imf: 'diplomacy',
  int_war: 'crisis',
  guerra_join: 'crisis',
  guerra_nuke_threat: 'crisis',
  crisis: 'crisis',
  crisis_impeachment: 'crisis',
};

// Only replace scenes in which the player is acting as president. Events about
// named historical people, citizens, disasters or alleged crimes keep their art.
const EVENT_CONTEXTS: Record<string, PresidentContext> = {
  pol_003: 'office',
  pol_004: 'congress',
  pol_007: 'crisis',
  pol_chain_003: 'diplomacy',
  int_001: 'diplomacy',
  int_004: 'diplomacy',
  int_005: 'diplomacy',
  int_010: 'press',
  arg_006: 'office',
  arg_007: 'diplomacy',
  scn_013: 'office',
  new_006: 'diplomacy',
  geo_007: 'diplomacy',
  geo_008: 'diplomacy',
  guerra_001: 'crisis',
  guerra_002: 'crisis',
  malvinas_001: 'diplomacy',
};

export function presidentContext(scene: string, eventId: string): PresidentContext | undefined {
  if (PRESIDENT_EXPANSION_ART[eventId]) return PRESIDENT_EXPANSION_ART[eventId];
  if (PRESIDENT_STORY_ART[eventId]) return PRESIDENT_STORY_ART[eventId];
  if (eventId.startsWith('party_')) return 'office';
  if (eventId.startsWith('law_') || eventId.startsWith('session_law_')) return 'congress';
  if (eventId.startsWith('cri_') || eventId.startsWith('sec_atentado_')) return 'crisis';
  if (eventId.startsWith('sec_')) return 'office';
  return EVENT_CONTEXTS[eventId] ?? BASE_CONTEXTS[scene];
}

export function selectPresidentScene(scene: string, eventId: string, presidentId: string): string {
  if (topicScene(eventId)) return scene;
  const context = presidentContext(scene, eventId);
  if (!context) return scene;
  const candidate = `president_${politicianFor(presidentId)}_${context}`;
  return (manifest as Record<string, string>)[candidate] ? candidate : scene;
}

export function presidentSceneEffect(scene: string): 'flash' | 'signal' | undefined {
  if (!scene.startsWith('president_')) return undefined;
  return scene.endsWith('_press') || scene.endsWith('_congress') ? 'flash' : 'signal';
}
