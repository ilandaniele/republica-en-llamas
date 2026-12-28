import { applyEffect } from '../../effects.js';
import type { ConquestEventChoice, ConquestState } from '../../types.js';
import { grantAmnesty } from '../acts.js';
import { inForce, signDecree } from '../decrees.js';
import { strikeAbroad } from '../diplomacy.js';
import { nearestProvince } from '../grid.js';
import { roll } from '../hero.js';
import { imprison } from '../jail.js';
import { hasTech } from '../tech.js';
import { unitsWithin, updateWorld, hurtUnit, logWorld } from '../state.js';
import type { Decree, WorldCard, WorldNews } from '../types.js';
import type { WorldCardDefinition, WorldOption } from './types.js';

type Apply = NonNullable<WorldOption['apply']>;

/** Turns inside for an outlaw who gives up. */
const SENTENCE_FOR_REBELS = 8;

/** The place is cleared: what was happening there no longer shows. */
export const clearScar: Apply = (state, { cell }) =>
  updateWorld(state, { scars: state.world!.scars.filter((scar) => scar.cell !== cell) });

/** An operation that can go well or badly. */
export const gamble = (
  chance: number,
  good: ConquestEventChoice,
  bad: ConquestEventChoice,
  news?: WorldNews,
): Pick<WorldOption, 'chance' | 'apply'> => ({
  chance,
  apply: (state, card) => {
    const [luck, rolled] = roll(state);
    const went = luck < chance;
    const province = nearestProvince(card.cell);
    const felt = applyEffect(rolled, province, went ? good : bad);
    if (!went) return felt;
    return news ? logWorld(clearScar(felt, card), news, { province }) : clearScar(felt, card);
  },
});

const decree =
  (id: Decree): Apply =>
  (state) =>
    inForce(state, id) ? state : signDecree(state, id);

const needsDrones: NonNullable<WorldOption['error']> = (state) =>
  hasTech(state, 'drones') ? null : 'needs_tech';
const needsCulprit: NonNullable<WorldOption['error']> = (_state, { nation }) => (nation ? null : 'unwilling');

/** Hits everything armed around a place from the air. */
export const strikeFrom = (state: ConquestState, { cell }: WorldCard): ConquestState =>
  unitsWithin(state, cell, 2)
    .filter(({ side }) => side !== 'state')
    .reduce((next, { id }) => hurtUnit(next, id, 5), state);

const DRONES: WorldOption = {
  id: 'send_drones',
  effect: { unrest: 3 },
  sends: 'drone',
  error: needsDrones,
  apply: (state, card) => strikeFrom(clearScar(state, card), card),
};

/** Attacks and raids: the president decides on the spot what to send. */
export const CRISIS_CARDS: readonly WorldCardDefinition[] = [
  {
    id: 'attack_bomb',
    options: [
      {
        id: 'send_rescue',
        effect: { unrest: -7, nation: { deficit: 1, approval: 2 } },
        sends: 'police',
      },
      { id: 'send_army', effect: { unrest: -2, nation: { approval: 1 } }, sends: 'infantry' },
      { id: 'speak_calm', effect: { unrest: -4, renown: 2 } },
      {
        id: 'blame_abroad',
        effect: { nation: { approval: 3 } },
        error: needsCulprit,
        tension: 1,
      },
    ],
  },
  {
    id: 'attack_hostages',
    options: [
      {
        id: 'raid',
        sends: 'police',
        ...gamble(
          0.6,
          { unrest: -8, nation: { approval: 5 } },
          { unrest: 9, nation: { approval: -6 } },
          'attack_foiled',
        ),
      },
      {
        id: 'negotiate',
        effect: { funds: -10, unrest: -5 },
        apply: clearScar,
        leadsTo: { card: 'ransom_weapons', turns: 3 },
      },
      {
        id: 'surround',
        sends: 'gendarmerie',
        ...gamble(
          0.78,
          { unrest: -4, nation: { approval: 2 } },
          { unrest: 5, nation: { approval: -3 } },
          'attack_foiled',
        ),
      },
    ],
  },
  {
    id: 'attack_sabotage',
    options: [
      { id: 'repair', effect: { nation: { deficit: 1, markets: 2 } }, apply: clearScar },
      { id: 'guard_sites', effect: { unrest: -2 }, sends: 'gendarmerie' },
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
        tension: 1,
      },
    ],
  },
  {
    id: 'attack_siege',
    options: [
      { id: 'send_army', effect: { nation: { approval: 2 } }, sends: 'infantry' },
      { id: 'send_tanks', effect: { unrest: 2 }, sends: 'armor' },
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
      { id: 'send_police', effect: { unrest: -1 }, sends: 'police' },
      { id: 'send_gendarmes', effect: { nation: { approval: 1 } }, sends: 'gendarmerie' },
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
      { id: 'send_tanks', effect: { nation: { approval: 1 } }, sends: 'armor' },
      { id: 'send_army', effect: {}, sends: 'infantry' },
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
        ...gamble(0.62, { heat: -10, renown: 3 }, { security: -25, funds: -10, heat: 5 }, 'slipped_away'),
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
        prison: SENTENCE_FOR_REBELS,
        apply: (state) => imprison(grantAmnesty(state), SENTENCE_FOR_REBELS),
      },
    ],
  },
];
