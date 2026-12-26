import { missingToLaunch, launchBomb } from '../../atom/orders.js';
import { atomOf, shiftAtom, updateAtom } from '../../atom/state.js';
import { fleeFrom, isInDanger, stopMissile } from '../../atom/strike.js';
import { inForce, signDecree } from '../../decrees.js';
import { hasTech } from '../../tech.js';
import type { ConquestState } from '../../../types.js';
import { option } from '../option.js';
import type { WorldCardDefinition, WorldOption } from '../types.js';
import { maybe } from './chance.js';

const goBelow = (state: ConquestState): ConquestState => updateAtom(state, { isBelow: true });

/** Out of the city, for whoever is in it. */
const leaveTarget = (state: ConquestState): ConquestState =>
  isInDanger(state) ? fleeFrom(state, atomOf(state).incoming!.cell) : state;

const evacuate = (state: ConquestState): ConquestState =>
  leaveTarget(inForce(state, 'evacuation') ? state : signDecree(state, 'evacuation'));

const needsShield: NonNullable<WorldOption['error']> = (state) =>
  hasTech(state, 'missile_shield') ? null : 'needs_tech';

const needsButton: NonNullable<WorldOption['error']> = (state, { nation }) => {
  if (!atomOf(state).warheads) return 'no_warhead';
  const missing = nation ? missingToLaunch(state, nation) : [];
  return missing.includes('reach') || atomOf(state).lost.includes(nation ?? '') ? 'no_reach' : null;
};

/** A missile is on its way: there is one turn, and nobody knows whether it is enough. */
export const SIREN_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'bomb_incoming',
    options: [
      { ...option('empty_the_city', { nation: { deficit: 1, approval: 2 } }, evacuate) },
      { id: 'red_phone', effect: { nation: { approval: -2 } }, ...maybe(0.3, stopMissile) },
      { id: 'shoot_it_down', error: needsShield, ...maybe(0.65, stopMissile) },
      {
        id: 'answer_in_kind',
        error: needsButton,
        apply: (state, { nation }) => launchBomb(goBelow(state), nation!),
      },
    ],
  },
  {
    id: 'bomb_siren',
    options: [
      { id: 'drive_out', effect: { security: -4 }, ...maybe(0.75, leaveTarget, goBelow) },
      option('go_below', { security: 2 }, goBelow),
      { id: 'carry_the_neighbour', effect: { renown: 10, support: 3 }, ...maybe(0.5, leaveTarget, goBelow) },
    ],
  },
  {
    id: 'bomb_radio',
    options: [
      option('open_the_house', { funds: -4, renown: 7, support: 2 }),
      option('stock_up', { funds: -6, security: 8 }),
      option('stay_by_the_radio', { unrest: 2 }),
    ],
  },
];

/** What is left the day after. */
export const AFTERMATH_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'atom_aftermath',
    options: [
      option('go_to_the_ruins', { nation: { approval: 8, unrest: -4 } }, (state) =>
        shiftAtom(state, { dose: 15 }),
      ),
      option('soup_and_blankets', { funds: -8, unrest: -12, nation: { approval: 5, deficit: 2 } }),
      { ...option('soldiers_first', { nation: { unrest: -6, approval: -5 } }), sends: 'infantry' },
    ],
  },
  {
    id: 'atom_ash_rain',
    options: [
      { ...option('seal_the_windows', { funds: -3 }), atom: { dose: -4 } },
      { ...option('look_for_the_missing', { renown: 9, support: 3 }), atom: { dose: 16 } },
      { ...option('walk_away', { funds: -5, security: -5 }), atom: { dose: 5 } },
    ],
  },
  {
    id: 'bomb_world',
    options: [
      { ...option('ask_for_a_truce', { renown: 3 }), atom: { alarm: -8 } },
      option('send_a_plane', { funds: -7, renown: 6, nation: { approval: 1 } }),
      option('fill_the_pantry', { funds: -3, unrest: 3, security: 4 }),
    ],
  },
  {
    id: 'atom_sick',
    options: [
      { ...option('hospital_bed', { funds: -9 }), atom: { dose: -45 } },
      { ...option('home_remedies', { security: -3 }), atom: { dose: -12 } },
      option('tell_nobody', { renown: 2, security: -8 }),
    ],
  },
];
