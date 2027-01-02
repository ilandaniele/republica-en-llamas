/** The figures always in sight: first how the country is doing, then what the player has. */
export const HUD_ITEMS = [
  'inflation',
  'dollar',
  'unemployment',
  'unrest',
  'crime',
  'approval',
  'alarm',
  'elections',
  'money',
  'renown',
  'security',
  'energy',
  'dose',
  'actions',
] as const;
export const PLACE_ITEMS = ['support', 'strength', 'moves'] as const;
export const MAP_MARKS = ['move', 'order', 'hero', 'red', 'colour', 'badge', 'strength', 'card'] as const;
export const TONES = ['gold', 'red', 'good', 'bad'] as const;
export const TURN_STEPS = ['cards', 'act', 'end'] as const;

export type HudItem = (typeof HUD_ITEMS)[number];
