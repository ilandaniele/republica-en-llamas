import { ATOM_COST, atomError, mediate } from '../../atom/orders.js';
import { LAB_CELL, dismantle, testBomb } from '../../atom/programme.js';
import { shiftAtom } from '../../atom/state.js';
import { pollute } from '../../atom/strike.js';
import { nearestProvince } from '../../grid.js';
import { logWorld } from '../../state.js';
import type { ConquestState } from '../../../types.js';
import { option } from '../option.js';
import type { WorldCardDefinition } from '../types.js';
import { maybe } from './chance.js';

const leak = (state: ConquestState): ConquestState => {
  const province = nearestProvince(LAB_CELL);
  return logWorld(pollute(state, province, 30), 'atom_accident', { province });
};

/** What reaches the president's desk while the country builds its bomb, or watches others about to use theirs. */
export const LABORATORY_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'atom_inspectors',
    options: [
      {
        ...option('show_everything', { nation: { markets: 2 } }),
        atom: { progress: -20, suspicion: -45, alarm: -3 },
      },
      {
        id: 'paint_the_walls',
        ...maybe(
          0.55,
          (state) => shiftAtom(state, { suspicion: -20 }),
          (state) => shiftAtom(state, { suspicion: 25 }),
        ),
      },
      {
        ...option('close_the_gate', { nation: { approval: 3, markets: -4 } }),
        atom: { suspicion: 15, alarm: 4 },
      },
    ],
  },
  {
    id: 'atom_leak',
    options: [
      { ...option('stop_and_clean', { nation: { approval: 2, deficit: 1 } }), atom: { progress: -15 } },
      {
        id: 'say_it_is_steam',
        ...maybe(0.5, (state) => shiftAtom(state, { suspicion: 5 }), leak),
      },
      {
        ...option('evacuate_the_town', { unrest: 4, nation: { deficit: 1 } }),
        atom: { suspicion: 12, progress: -4 },
      },
    ],
  },
  {
    id: 'atom_mole',
    options: [
      { ...option('expel_quietly'), atom: { suspicion: 6 } },
      {
        id: 'feed_false_papers',
        ...maybe(
          0.6,
          (state) => shiftAtom(state, { suspicion: -25 }),
          (state) => shiftAtom(state, { suspicion: 20, progress: -8 }),
        ),
      },
      { ...option('show_him_on_tv', { nation: { approval: 5 } }), atom: { suspicion: 14, alarm: 3 } },
    ],
  },
  {
    id: 'atom_ready',
    options: [
      {
        id: 'light_the_desert',
        effect: { funds: -ATOM_COST.test! },
        error: (state) => atomError(state, 'test'),
        apply: testBomb,
      },
      { ...option('keep_the_secret', { nation: { deficit: 0.5 } }), atom: { suspicion: 10 } },
      option('give_it_up', { nation: { approval: 1 } }, dismantle),
    ],
  },
  {
    id: 'bomb_brink',
    options: [
      {
        id: 'offer_buenos_aires',
        effect: { funds: -6 },
        chance: 0.55,
        apply: (state) => mediate(state, 0.55),
      },
      { ...option('stand_with_them', { nation: { markets: 2 } }), ties: 18, atom: { alarm: 5 } },
      option('stay_out', { nation: { approval: 1 } }),
    ],
  },
  {
    id: 'atom_summit',
    options: [
      option('disarm_first', { renown: 8, nation: { approval: 1 } }, dismantle),
      { ...option('freeze_the_arsenal', { nation: { markets: 4 } }), atom: { alarm: -8, suspicion: -20 } },
      { ...option('leave_the_chair', { nation: { approval: 3, markets: -3 } }), atom: { alarm: 6 } },
    ],
  },
  {
    id: 'atom_physicists',
    options: [
      {
        ...option('hear_them_out', { nation: { approval: -1 } }),
        science: 10,
        atom: { suspicion: 5 },
      },
      { ...option('medicine_instead', { nation: { approval: 3, deficit: 0.5 } }), science: 4 },
      { ...option('publish_the_letter', { nation: { markets: 2, approval: -1 } }), atom: { alarm: -3 } },
    ],
  },
];
