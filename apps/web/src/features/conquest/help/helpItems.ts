/** The figures of the line over the map, in its order. */
export const HUD_ITEMS = [
  'actions',
  'money',
  'renown',
  'security',
  'crime',
  'approval',
  'alarm',
  'dose',
  'elections',
] as const;
export const PLACE_ITEMS = ['unrest', 'support', 'strength', 'moves'] as const;
export const MAP_MARKS = ['colour', 'badge', 'strength', 'hero', 'red', 'card'] as const;
export const TONES = ['gold', 'red', 'good', 'bad'] as const;
export const TURN_STEPS = ['cards', 'act', 'end'] as const;

export type HudItem = (typeof HUD_ITEMS)[number];
