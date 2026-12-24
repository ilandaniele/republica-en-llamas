import { applyEffect } from '../../effects.js';
import { convict } from '../../life.js';
import type { ConquestEventChoice, ConquestState } from '../../types.js';
import { grantAmnesty } from '../acts.js';
import { inForce, signDecree } from '../decrees.js';
import { dispatchState } from '../dispatch.js';
import { escalate, strikeAbroad } from '../diplomacy.js';
import { nearestProvince } from '../grid.js';
import { roll } from '../hero.js';
import { hasTech } from '../tech.js';
import { unitsWithin, updateWorld, hurtUnit, logWorld } from '../state.js';
import type { Decree, FieldUnitType, WorldCard, WorldNews } from '../types.js';
import type { WorldCardDefinition, WorldOption } from './types.js';

type Apply = NonNullable<WorldOption['apply']>;

const send =
  (type: FieldUnitType): Apply =>
  (state, { cell }) =>
    dispatchState(state, type, cell);

/** The place is cleared: what was happening there no longer shows. */
export const clearScar: Apply = (state, { cell }) =>
  updateWorld(state, { scars: state.world!.scars.filter((scar) => scar.cell !== cell) });

/** An operation that can go well or badly. */
const gamble =
  (
    chance: number,
    good: ConquestEventChoice,
    bad: ConquestEventChoice,
    always: Apply = (state) => state,
    news: WorldNews | null = 'attack_foiled',
  ): Apply =>
  (state, card) => {
    const [luck, rolled] = roll(state);
    const went = luck < chance;
    const province = nearestProvince(card.cell);
    const felt = applyEffect(rolled, province, went ? good : bad);
    const cleared = went ? clearScar(felt, card) : felt;
    return always(went && news ? logWorld(cleared, news, { province }) : cleared, card);
  };

const decree =
  (id: Decree): Apply =>
  (state) =>
    inForce(state, id) ? state : signDecree(state, id);

const needsDrones: NonNullable<WorldOption['error']> = (state) =>
  hasTech(state, 'drones') ? null : 'needs_tech';
const needsCulprit: NonNullable<WorldOption['error']> = (_state, { nation }) => (nation ? null : 'unwilling');

/** Hits everything armed around a place from the air. */
const strikeFrom = (state: ConquestState, { cell }: WorldCard): ConquestState =>
  unitsWithin(state, cell, 2)
    .filter(({ side }) => side !== 'state')
    .reduce((next, { id }) => hurtUnit(next, id, 5), state);

const DRONES: WorldOption = {
  id: 'send_drones',
  effect: { unrest: 3 },
  error: needsDrones,
  apply: (state, card) => strikeFrom(dispatchState(clearScar(state, card), 'drone', card.cell), card),
};

/** Attacks and raids: the president decides on the spot what to send. */
export const CRISIS_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'attack_bomb',
    options: [
      {
        id: 'send_rescue',
        effect: { unrest: -7, nation: { deficit: 1, approval: 2 } },
        apply: send('police'),
      },
      { id: 'send_army', effect: { unrest: -2, nation: { approval: 1 } }, apply: send('infantry') },
      { id: 'speak_calm', effect: { unrest: -4, renown: 2 } },
      {
        id: 'blame_abroad',
        effect: { nation: { approval: 3 } },
        error: needsCulprit,
        apply: (state, { nation }) => escalate(state, nation!),
      },
    ],
  },
  {
    id: 'attack_hostages',
    options: [
      {
        id: 'raid',
        apply: gamble(
          0.6,
          { unrest: -8, nation: { approval: 5 } },
          { unrest: 9, nation: { approval: -6 } },
          send('police'),
        ),
      },
      { id: 'negotiate', effect: { funds: -10, unrest: -5 }, apply: clearScar },
      {
        id: 'surround',
        apply: gamble(
          0.78,
          { unrest: -4, nation: { approval: 2 } },
          { unrest: 5, nation: { approval: -3 } },
          send('gendarmerie'),
        ),
      },
    ],
  },
  {
    id: 'attack_sabotage',
    options: [
      { id: 'repair', effect: { nation: { deficit: 1, markets: 2 } }, apply: clearScar },
      { id: 'guard_sites', effect: { unrest: -2 }, apply: send('gendarmerie') },
      { id: 'ration', effect: { unrest: 4, nation: { dollar: -0.5 } } },
    ],
  },
  {
    id: 'attack_cyber',
    options: [
      { id: 'shut_down', effect: { unrest: 3, nation: { markets: 2 } }, apply: clearScar },
      { id: 'pay_ransom', effect: { nation: { deficit: 1, approval: -2, markets: 4 } } },
      {
        id: 'strike_back',
        effect: { nation: { approval: 2 } },
        error: needsCulprit,
        apply: (state, { nation }) => escalate(state, nation!),
      },
    ],
  },
  {
    id: 'attack_siege',
    options: [
      { id: 'send_army', effect: { nation: { approval: 2 } }, apply: send('infantry') },
      { id: 'send_tanks', effect: { unrest: 2 }, apply: send('armor') },
      DRONES,
      {
        id: 'evacuate',
        effect: { unrest: -6, nation: { deficit: 1 } },
        apply: decree('evacuation'),
      },
    ],
  },
  {
    id: 'attack_strike',
    options: [
      { id: 'close_sky', effect: { unrest: -3 }, apply: decree('close_airspace') },
      {
        id: 'hit_back',
        effect: { nation: { approval: 4 } },
        apply: (state, { nation }) => (nation ? strikeAbroad(state, nation) : state),
      },
      { id: 'go_to_un', effect: { renown: 3, nation: { markets: 2 } } },
      { id: 'evacuate', effect: { unrest: -7, nation: { deficit: 1 } }, apply: decree('evacuation') },
    ],
  },
  {
    id: 'arms_raid',
    options: [
      { id: 'send_police', effect: { unrest: -1 }, apply: send('police') },
      { id: 'send_gendarmes', effect: { nation: { approval: 1 } }, apply: send('gendarmerie') },
      {
        id: 'offer_amnesty',
        effect: { unrest: -5, nation: { approval: -2 } },
        apply: (state, { cell }) => {
          const band = unitsWithin(state, cell, 4).find(({ side }) => side === 'rebels');
          return band ? hurtUnit(state, band.id, 5) : state;
        },
      },
    ],
  },
  {
    id: 'tank_raid',
    options: [
      { id: 'send_tanks', effect: { nation: { approval: 1 } }, apply: send('armor') },
      { id: 'send_army', effect: {}, apply: send('infantry') },
      DRONES,
    ],
  },
  {
    id: 'war_council',
    options: [
      { id: 'mobilize', effect: { momentum: 1 }, apply: decree('mobilization') },
      { id: 'close_borders', effect: { unrest: -1 }, apply: decree('close_borders') },
      { id: 'rally_nation', effect: { nation: { approval: 5, unrest: -2 } } },
    ],
  },
  {
    id: 'caught_in_attack',
    options: [
      { id: 'help_wounded', effect: { renown: 9, security: -9 } },
      { id: 'run', effect: { security: -2 } },
      { id: 'film', effect: { renown: 5, unrest: 3 } },
    ],
  },
  {
    id: 'cornered',
    options: [
      {
        id: 'slip_away',
        apply: gamble(
          0.62,
          { heat: -10, renown: 3 },
          { security: -25, funds: -10, heat: 5 },
          undefined,
          'slipped_away',
        ),
      },
      {
        id: 'open_fire',
        effect: { heat: 15, unrest: 5, renown: 5, security: -12 },
        error: (state) => (state.world!.arms > 0 ? null : 'needs_arms'),
        apply: (state, { cell }) =>
          unitsWithin(updateWorld(state, { arms: state.world!.arms - 1 }), cell, 1)
            .filter(({ side }) => side === 'state')
            .reduce(
              (next, { id }) => hurtUnit(next, id, 5),
              updateWorld(state, { arms: state.world!.arms - 1 }),
            ),
      },
      {
        id: 'surrender',
        effect: { heat: -60, renown: -6, funds: -10 },
        apply: (state) => convict(grantAmnesty(state)),
      },
    ],
  },
];
