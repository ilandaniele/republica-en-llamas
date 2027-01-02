import { holdsPresidency } from '../../presidency.js';
import { shiftCareer } from '../../paths.js';
import type { ConquestState } from '../../types.js';
import type { Act } from '../acts.js';
import type { WorldError } from '../errors.js';
import { foreignCityAt } from '../grid.js';
import { warmTo } from '../nations.js';
import { dealWorldCard, logWorld, updateWorld } from '../state.js';
import { becomeResident, lifeIn, nationHere, rankIn, shiftAbroad, updateLife } from './state.js';

export type AbroadActId =
  | 'meet_locals'
  | 'work_abroad'
  | 'seek_movement'
  | 'militate_abroad'
  | 'speak_abroad'
  | 'seek_residency'
  | 'run_abroad'
  | 'state_visit';

const JOIN_CARD = 'abroad_join';
const ELECTED_CARD = 'abroad_council_night';
const FAME_TO_JOIN = 18;
const FAME_TO_STAY = 30;
export const FAME_TO_RUN = 50;
const VISIT_REST = 6;
const visitKey = (nation: string) => `visit:${nation}`;

const here = (state: ConquestState) => nationHere(state)!;
const lifeHere = (state: ConquestState) => lifeIn(state, here(state));

type Rule = (state: ConquestState) => WorldError | null;
const needs =
  (error: WorldError, isMet: (state: ConquestState) => boolean): Rule =>
  (state) =>
    isMet(state) ? null : error;
/** The first thing that stands in the way; everything here happens in a foreign city. */
const inTown =
  (...rules: Rule[]): Rule =>
  (state) => {
    if (!foreignCityAt(state.world!.hero.cell)) return 'not_here';
    return rules.reduce<WorldError | null>((error, rule) => error ?? rule(state), null);
  };

const asPrivatePerson = needs('official_office', (state) => !holdsPresidency(state));
const asPresident = needs('not_president', holdsPresidency);
const withMovement = needs('needs_movement', (state) => !!lifeHere(state).movement);
const isCommoner = (state: ConquestState) => !holdsPresidency(state);

function win(state: ConquestState, cell: number): ConquestState {
  const nation = here(state);
  const seated = updateLife(state, nation, { hasSeat: true });
  const known = { ...seated, player: shiftCareer(seated.player, { renown: 10 }) };
  return dealWorldCard(logWorld(known, 'abroad_elected', { nation }), { id: ELECTED_CARD, cell, nation });
}

function visit(state: ConquestState): ConquestState {
  const nation = here(state);
  const dealt = { ...state.world!.dealt, [visitKey(nation)]: state.turn };
  return logWorld(warmTo(updateWorld(state, { dealt }), nation, 7), 'state_visit', { nation });
}

/** What a foreigner can do in the city of another country; each one costs an action. */
export const ABROAD_ACTS: Record<AbroadActId, Act> = {
  meet_locals: { isAbroad: true, effect: { funds: -2 }, abroad: { fame: 6 }, error: inTown() },
  work_abroad: {
    isAbroad: true,
    effect: { funds: 9, energy: -14 },
    abroad: { fame: 1, attention: 5 },
    error: inTown(asPrivatePerson),
    suits: isCommoner,
  },
  seek_movement: {
    isAbroad: true,
    effect: {},
    error: inTown(
      asPrivatePerson,
      needs('in_force', (state) => !lifeHere(state).movement),
      needs('needs_fame', (state) => lifeHere(state).fame >= FAME_TO_JOIN),
    ),
    suits: (state) => isCommoner(state) && !lifeHere(state).movement,
    apply: (state, cell) => dealWorldCard(state, { id: JOIN_CARD, cell, nation: here(state) }),
  },
  militate_abroad: {
    isAbroad: true,
    effect: { funds: -1, energy: -8 },
    abroad: { fame: 4, militancy: 10, attention: 8 },
    error: inTown(asPrivatePerson, withMovement),
    suits: (state) => isCommoner(state) && !!lifeHere(state).movement,
  },
  speak_abroad: {
    isAbroad: true,
    effect: { funds: -6, renown: 3, energy: -6 },
    abroad: { fame: 11, militancy: 4, attention: 16 },
    error: inTown(),
  },
  seek_residency: {
    isAbroad: true,
    effect: { funds: -12 },
    abroad: { attention: -20 },
    error: inTown(
      asPrivatePerson,
      needs('in_force', (state) => !lifeHere(state).isResident),
      needs('needs_fame', (state) => lifeHere(state).fame >= FAME_TO_STAY),
    ),
    suits: (state) => isCommoner(state) && !lifeHere(state).isResident,
    apply: (state) => becomeResident(state, here(state)),
  },
  run_abroad: {
    isAbroad: true,
    effect: { funds: -14 },
    error: inTown(
      asPrivatePerson,
      withMovement,
      needs('in_force', (state) => !lifeHere(state).hasSeat),
      needs('needs_residency', (state) => !!lifeHere(state).isResident),
      needs('needs_leadership', (state) => rankIn(state, here(state)) === 'leader'),
      needs('needs_fame', (state) => lifeHere(state).fame >= FAME_TO_RUN),
    ),
    suits: (state) => isCommoner(state) && !!lifeHere(state).movement && !lifeHere(state).hasSeat,
    risk: {
      chance: 0.05,
      bonus: (state) => lifeHere(state).fame / 125,
      caught: { funds: -14, renown: 2 },
      fail: (state) => shiftAbroad(state, here(state), { fame: -10 }),
    },
    apply: win,
    failure: 'abroad_lost',
  },
  state_visit: {
    isAbroad: true,
    effect: { funds: -4, renown: 2 },
    abroad: { fame: 8 },
    error: inTown(
      asPresident,
      needs('not_ready', (state) => {
        const last = state.world!.dealt[visitKey(here(state))];
        return last === undefined || state.turn - last >= VISIT_REST;
      }),
    ),
    suits: holdsPresidency,
    apply: visit,
  },
};
