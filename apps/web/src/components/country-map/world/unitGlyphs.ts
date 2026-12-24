import type { MapPiece } from './mapWorld.js';

/** Line drawings of 24 by 24, one per kind of piece. */
export const UNIT_GLYPHS: Record<MapPiece['look'], string> = {
  hero: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21c.4-4.6 3-7 7-7s6.6 2.4 7 7',
  hero_president: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21c.4-4.6 3-7 7-7s6.6 2.4 7 7M8.5 14.7 15 21',
  hero_rebel: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM8.2 7.5h7.6M5 21c.4-4.6 3-7 7-7s6.6 2.4 7 7',
  infantry:
    'M6 11a6 6 0 0 1 12 0M4.5 11h15M8.5 11v2.5a3.5 3.5 0 0 0 7 0V11M5 21c.7-2.7 2.5-4 4.5-4h5c2 0 3.8 1.3 4.5 4',
  armor: 'M6 13h13l2 3-2 3H6l-3-3 3-3ZM9 13V9h7v4M16 10.5h6M8 16h.01M12 16h.01M16 16h.01',
  artillery: 'M9.5 20a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM8 13 20 5l1.5 2.3L12.6 14M12.5 18H20',
  police: 'M12 3 5 6v5c0 4.5 2.8 8 7 10 4.2-2 7-5.5 7-10V6l-7-3ZM9 11.5l2.2 2.2L15.3 9.5',
  gendarmerie:
    'M3 9h13l4 4v4H3V9ZM7.5 19.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM16 19.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM8 9V6h5v3',
  rebels:
    'M7 21v-8.5a1.7 1.7 0 0 1 3.4 0V7.2a1.5 1.5 0 0 1 3 0v4a1.5 1.5 0 0 1 3 0v1.3a1.5 1.5 0 0 1 2.6 1V17l-1.5 4',
  warship: 'M2.5 14h19l-3 5H5.5l-3-5ZM7 14v-3h8v3M10 11V6M10 7.5h4M17 14v-2h2.5',
  submarine: 'M3 15c0-2.2 2-4 5-4h9l4-2v10l-4-1.5H8c-3 0-5-.5-5-2.5ZM10 11V7.5h4V11M12 7.5V5h2',
  drone: 'M10 11h4l1.5 5h-7l1.5-5ZM10.5 11 6 7M13.5 11 18 7M3 7h6M15 7h6M12 16v3',
  swarm: 'M4 6h4M6 6v3M10 4.5h4M12 4.5v3M16 6h4M18 6v3M7 13h4M9 13v3M13 13h4M15 13v3M10 19.5h4M12 19.5V21',
};
