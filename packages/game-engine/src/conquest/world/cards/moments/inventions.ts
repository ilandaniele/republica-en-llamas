import { holdsPresidency } from '../../../presidency.js';
import type { ConquestState } from '../../../types.js';
import { standingCities } from '../../atom/state.js';
import { BORDERING_NATIONS, capitalCell } from '../../grid.js';
import { nationsNow, tiesWith } from '../../nations.js';
import { unitsOf } from '../../state.js';
import { hasTech } from '../../tech.js';
import type { WorldCard } from '../../types.js';
import { strikeFrom } from '../crises.js';
import { leads, option } from '../option.js';
import type { Moment } from '../types.js';

type Setting = Pick<WorldCard, 'cell' | 'nation'>;

/** What a finished project brings to the president's desk. */
const invented =
  (tech: string, weight: number, setting: (state: ConquestState) => Setting | null): Moment['arise'] =>
  (state) => {
    const place = holdsPresidency(state) && hasTech(state, tech) ? setting(state) : null;
    return place && { weight, ...place };
  };

const someCity = (state: ConquestState): Setting => {
  const cities = standingCities(state);
  return { cell: cities[(state.turn * 7) % cities.length]!.cell };
};
const inProvince = (province: string) => (): Setting => ({ cell: capitalCell(province) });
/** A country with money for it and no quarrel with Argentina. */
function buyer(state: ConquestState): Setting | null {
  const buyers = nationsNow(state).filter(({ id, power }) => power >= 4 && tiesWith(state, id).tension === 0);
  const nation = buyers[(state.turn * 11) % Math.max(1, buyers.length)]?.id;
  return nation ? { cell: state.world!.hero.cell, nation } : null;
}
const neighbour = (state: ConquestState): Setting => ({
  cell: state.world!.hero.cell,
  nation: BORDERING_NATIONS[state.turn % BORDERING_NATIONS.length]!,
});
const hiddenCamp = (state: ConquestState): Setting | null => {
  const [band] = unitsOf(state, 'rebels');
  return band ? { cell: band.cell } : null;
};

/** Every invention changes something, and somebody comes to talk about it. */
export const INVENTION_MOMENTS: readonly Moment[] = [
  {
    id: 'nation_buys_drones',
    arise: invented('drones', 2, buyer),
    options: [
      { ...option('sell_armed', { unrest: 1, nation: { reserves: 4, approval: -3 } }), ties: 12 },
      { ...option('sell_civilian', { nation: { reserves: 1.5, markets: 1 } }), ties: 5 },
      { ...option('refuse', { nation: { approval: 1 } }), ties: -6 },
    ],
  },
  {
    id: 'nation_asks_vaccines',
    arise: invented('vaccines', 2, neighbour),
    options: [
      { ...option('donate', { nation: { deficit: 0.5, approval: 1 } }), ties: 16 },
      { ...option('sell_doses', { nation: { reserves: 1.5 } }), ties: 3 },
      { ...option('locals_first', { nation: { approval: 2 } }), ties: -9 },
    ],
  },
  {
    id: 'salt_flat_water',
    isOnce: true,
    arise: invented('lithium_batteries', 3, inProvince('38')),
    options: [
      option('share_royalties', { unrest: -8, nation: { deficit: 0.5, dollar: -0.3 } }),
      leads(option('push_on', { unrest: 7, nation: { markets: 4, dollar: -0.8 } }), 'salt_blockade', 3),
      option('pause_project', { unrest: -4, nation: { markets: -3, approval: 1 } }),
    ],
  },
  {
    id: 'reactor_town',
    isOnce: true,
    arise: invented('nuclear_power', 3, inProvince('62')),
    options: [
      option('hold_referendum', { funds: -4, unrest: -6, nation: { approval: 2 } }),
      option('build_it', { unrest: 6, nation: { inflation: -0.8, unemployment: -0.2 } }),
      option('move_it', { nation: { deficit: 1 } }),
    ],
  },
  {
    id: 'algorithm_fires',
    isOnce: true,
    arise: invented('artificial_intelligence', 3, someCity),
    options: [
      option('retrain_people', { unrest: -5, nation: { deficit: 1, unemployment: -0.2 } }),
      option('tax_machines', { nation: { deficit: -1, markets: -3, approval: 1 } }),
      option('let_it_run', { unrest: 5, nation: { markets: 4, unemployment: 0.4 } }),
    ],
  },
  {
    id: 'station_reopens',
    isOnce: true,
    arise: invented('railways', 2, someCity),
    options: [
      option('ride_along', { unrest: -4, nation: { approval: 2 } }),
      option('cheap_tickets', { unrest: -7, nation: { deficit: 0.5 } }),
      option('freight_first', { nation: { markets: 3, dollar: -0.4 } }),
    ],
  },
  {
    id: 'photo_from_above',
    arise: invented('satellites', 4, hiddenCamp),
    options: [
      { ...option('raid_the_camp', { nation: { approval: 1 } }), sends: 'infantry' },
      { ...option('strike_the_camp', { unrest: 4 }, strikeFrom) },
      option('publish_photo', { renown: 3, unrest: -2, nation: { approval: 2 } }),
    ],
  },
  {
    id: 'first_crew',
    isOnce: true,
    arise: invented('space_program', 3, inProvince('14')),
    options: [
      { ...option('fund_mission', { nation: { deficit: 1, approval: 5 } }), science: 8 },
      option('bring_schools', { unrest: -6, nation: { approval: 3 } }),
      option('sell_seats', { nation: { reserves: 2, approval: -2 } }),
    ],
  },
  {
    id: 'leaked_register',
    isOnce: true,
    arise: invented('digital_state', 2, inProvince('02')),
    options: [
      option('tell_everyone', { nation: { approval: -1, unrest: -1 } }),
      option('fix_in_silence', { heat: 5, nation: { deficit: 0.5 } }),
      { ...option('hire_the_hacker', { funds: -5 }), science: 5 },
    ],
  },
];
