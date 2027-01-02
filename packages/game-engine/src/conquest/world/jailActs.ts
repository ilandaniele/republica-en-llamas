import type { ConquestState } from '../types.js';
import type { Act, ActId } from './acts.js';
import type { WorldError } from './errors.js';
import { goUnderground } from './hiding.js';
import { openGate, shiftJail } from './jail.js';
import { updateWorld } from './state.js';

type JailActId = Extract<ActId, 'work_inside' | 'study_inside' | 'win_respect' | 'pay_guard' | 'escape_jail'>;

const doneKey = (id: JailActId) => `inside:${id}`;
/** The workshop, the classroom and the hole in the wall open once a day. */
const onceATurn =
  (id: JailActId) =>
  (state: ConquestState): WorldError | null =>
    state.world!.dealt[doneKey(id)] === state.turn ? 'not_ready' : null;
const markDone = (state: ConquestState, id: JailActId): ConquestState =>
  updateWorld(state, { dealt: { ...state.world!.dealt, [doneKey(id)]: state.turn } });

/** What there is to do between four walls: serve the time, or make a name in it. */
export const JAIL_ACTS: Record<JailActId, Act> = {
  work_inside: {
    isInside: true,
    effect: { funds: 5, energy: -10 },
    error: onceATurn('work_inside'),
    apply: (state) => markDone(state, 'work_inside'),
  },
  study_inside: {
    isInside: true,
    effect: { renown: 1 },
    jail: { turns: -1 },
    error: onceATurn('study_inside'),
    apply: (state) => markDone(state, 'study_inside'),
  },
  win_respect: {
    isInside: true,
    effect: { security: -2 },
    jail: { respect: 9 },
    risk: { chance: 0.75, caught: { security: -10 } },
  },
  pay_guard: { isInside: true, effect: { funds: -5, heat: -5 }, jail: { respect: 6 } },
  escape_jail: {
    isInside: true,
    effect: { heat: 45, renown: 4 },
    error: onceATurn('escape_jail'),
    risk: {
      chance: 0.22,
      bonus: (state) => state.world!.jail!.respect / 250,
      caught: { security: -14 },
      fail: (state) => markDone(shiftJail(state, { turns: 3 }), 'escape_jail'),
    },
    apply: (state) => goUnderground(openGate(state)),
    news: 'broke_out',
    failure: 'break_failed',
  },
};
