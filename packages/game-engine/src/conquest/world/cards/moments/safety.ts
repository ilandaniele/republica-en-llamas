import { crimeAround, nationalCrime } from '../../../crime.js';
import { hireGuards } from '../../../guards.js';
import { holdsPresidency } from '../../../presidency.js';
import type { ConquestState } from '../../../types.js';
import { capitalCell } from '../../grid.js';
import { leadsResistance } from '../../sides.js';
import { option } from '../option.js';
import type { Moment } from '../types.js';

const ALARM = 45;

const governs = (state: ConquestState) => holdsPresidency(state) || state.player.office === 'gobernador';
const weightOf = (crime: number) => 1.5 + (crime - ALARM) / 12;

/** Crime as whoever walks the street, or whoever has to answer for it, lives it. */
export const SAFETY_MOMENTS: readonly Moment[] = [
  {
    id: 'crime_alarm',
    arise: (state) => {
      const crime = crimeAround(state);
      if (crime < ALARM || governs(state) || leadsResistance(state)) return null;
      return { weight: weightOf(crime), cell: state.world!.hero.cell };
    },
    options: [
      option('join_watch', { security: 9, renown: 2, unrest: -2 }),
      option('hire_guard', { funds: -9, security: 18 }, hireGuards),
      { ...option('march_for_safety', { renown: 6, unrest: 2 }), sends: 'police' },
    ],
  },
  {
    id: 'crime_wave',
    arise: (state) => {
      const crime = holdsPresidency(state) ? nationalCrime(state) : crimeAround(state);
      if (crime < ALARM || !governs(state) || leadsResistance(state)) return null;
      return { weight: weightOf(crime), cell: capitalCell(state.player.home) };
    },
    options: [
      { ...option('more_patrols', { nation: { approval: 2, deficit: 1 } }), sends: 'police' },
      option('jobs_and_schools', { unrest: -5, nation: { unemployment: -1, deficit: 2 } }),
      { ...option('iron_fist', { unrest: 6, nation: { approval: 4, unrest: 1 } }), sends: 'gendarmerie' },
    ],
  },
];
