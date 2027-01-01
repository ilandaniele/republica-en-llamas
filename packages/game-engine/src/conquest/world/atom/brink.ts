import { byText } from '../../../utils.js';
import { stepRng } from '../../support.js';
import type { ConquestState } from '../../types.js';
import { nationOf, nationsNow, tiesWith } from '../nations.js';
import { logWorld } from '../state.js';
import type { Standoff } from '../types.js';
import { ableNations, areRivals, armedNations } from './powers.js';
import { atomOf, shiftAtom, updateAtom } from './state.js';
import { detonate, launchAt, strikeNation } from './strike.js';

export const MAX_BRINK = 5;
const CALM = 10;
const DRIFT = 0.25;
const START_CHANCE = 0.02;

/** Everything two powers need at once before one of them presses the button. */
const BUTTON = { alarm: 55, turns: 4, chance: 0.2 } as const;
const REPLY_CHANCE = 0.85;
const VOLLEY_CHANCE = 0.55;
const VOLLEY = 4;
const MAX_VOLLEYS = 8;
/** From how many bombs nobody is safe, however far. */
const WORLD_WAR = 12;

/** Luck from which a quarrel cools; at the very edge nobody wants to blink first. */
const COOLING = 0.66;
const STUBBORN = 0.78;

/** How worried the world is when nothing new happens. */
function usualAlarm(state: ConquestState): number {
  const { standoff, newcomers, warheads, suspicion, progress } = atomOf(state);
  const armedFoes = armedNations(state).filter((id) => tiesWith(state, id).tension >= 5).length;
  return (
    CALM +
    (standoff ? standoff.rung * 9 : 0) +
    newcomers.length * 3 +
    Math.min(4, state.world!.wars.length) * 4 +
    armedFoes * 6 +
    (warheads ? 8 : 0) +
    (progress === null ? 0 : suspicion / 12)
  );
}

export function runAlarm(state: ConquestState): ConquestState {
  const { alarm } = atomOf(state);
  const [rng, rolled] = stepRng(state);
  const step = (usualAlarm(state) - alarm) * DRIFT + (rng() * 5 - 2.5);
  return updateAtom(rolled, { alarm: Math.round(Math.min(100, Math.max(0, alarm + step))) });
}

/** Any two armed countries of different sides may be the ones that quarrel. */
function openStandoff(state: ConquestState): ConquestState {
  const { alarm } = atomOf(state);
  const [rng, rolled] = stepRng(state);
  if (rng() > START_CHANCE + alarm / 1500) return rolled;
  const able = ableNations(rolled);
  const nation = able[Math.floor(rng() * able.length)];
  const rivals = able.filter((id) => nation && areRivals(id, nation));
  const rival = rivals[Math.floor(rng() * rivals.length)];
  if (!nation || !rival) return rolled;
  const standoff = { nation, rival, rung: 1, since: rolled.turn };
  return logWorld(shiftAtom(updateAtom(rolled, { standoff }), { alarm: 6 }), 'brink', { nation, rival });
}

export function coolStandoff(state: ConquestState, rungs = 1): ConquestState {
  const { standoff } = atomOf(state);
  if (!standoff) return state;
  const { nation, rival, rung } = standoff;
  if (rung > rungs) return updateAtom(state, { standoff: { ...standoff, rung: rung - rungs } });
  return logWorld(shiftAtom(updateAtom(state, { standoff: null }), { alarm: -6 }), 'brink_over', {
    nation,
    rival,
  });
}

/** The clock of the last rung starts when the quarrel gets there. */
function heatStandoff(state: ConquestState, standoff: Standoff): ConquestState {
  if (standoff.rung === MAX_BRINK) return state;
  const rung = standoff.rung + 1;
  const since = rung === MAX_BRINK ? state.turn : standoff.since;
  return updateAtom(state, { standoff: { ...standoff, rung, since } });
}

export const isAtTheButton = (state: ConquestState): boolean => {
  const { standoff, alarm } = atomOf(state);
  return (
    !!standoff &&
    standoff.rung === MAX_BRINK &&
    alarm >= BUTTON.alarm &&
    state.turn - standoff.since >= BUTTON.turns
  );
};

/** Bombs that fall on towns nobody will name: only the sky and the count feel them. */
function dropVolley(state: ConquestState): ConquestState {
  return shiftAtom(detonate(state, VOLLEY, VOLLEY * 700), { alarm: 100 });
}

const allyOf = (state: ConquestState, nation: string, luck: number): string | null => {
  const { lost } = atomOf(state);
  const allies = nationsNow(state).filter(
    ({ id, power, lean }) =>
      id !== nation && power >= 7 && lean === nationOf(nation).lean && !lost.includes(id),
  );
  return allies[Math.floor(luck * allies.length)]?.id ?? null;
};

/** Once the first one falls, the rest follow their orders. */
export function exchange(state: ConquestState, attacker: string, victim: string): ConquestState {
  const [rng, rolled] = stepRng(state);
  let next = strikeNation(updateAtom(rolled, { standoff: null }), victim);
  if (rng() > REPLY_CHANCE) return next;
  next = strikeNation(next, attacker);
  for (let volley = 0; volley < MAX_VOLLEYS && rng() < VOLLEY_CHANCE; volley++) {
    next = dropVolley(next);
    const ally = allyOf(next, volley % 2 ? attacker : victim, rng());
    if (ally) next = strikeNation(next, ally);
  }
  return atomOf(next).bombs >= WORLD_WAR ? dragArgentina(next, rng()) : next;
}

const DRAGGED_CHANCE = 0.3;

/** In a war of everyone against everyone, whoever likes Argentina the least may remember it. */
function dragArgentina(state: ConquestState, luck: number): ConquestState {
  const foe = ableNations(state)
    .map((id) => ({ id, relation: tiesWith(state, id).relation }))
    .sort((a, b) => a.relation - b.relation || byText(a.id, b.id))[0];
  return foe && luck < DRAGGED_CHANCE ? launchAt(state, foe.id) : state;
}

/** The quarrel between two powers climbs, cools or, very rarely, ends it all. */
export function runStandoff(state: ConquestState): ConquestState {
  const { standoff, alarm } = atomOf(state);
  if (!standoff) return openStandoff(state);
  const [rng, rolled] = stepRng(state);
  if (isAtTheButton(rolled) && rng() < BUTTON.chance)
    return exchange(rolled, standoff.nation, standoff.rival);
  const luck = rng();
  if (luck < 0.24 + alarm / 400) return heatStandoff(rolled, standoff);
  return luck > (standoff.rung === MAX_BRINK ? STUBBORN : COOLING) ? coolStandoff(rolled) : rolled;
}

const THREAT = { alarm: 60, turns: 3, beaten: 25, chance: 0.14 } as const;

/** An armed enemy at war with Argentina, frightened and with a reason. */
export function threatTo(state: ConquestState): string | null {
  const { alarm, warheads, used } = atomOf(state);
  if (alarm < THREAT.alarm) return null;
  const isArgentinaFeared = warheads > 0 || used > 0;
  const enemy = state.world!.wars.find(
    ({ nation, since, score }) =>
      ableNations(state).includes(nation) &&
      state.turn - since >= THREAT.turns &&
      (isArgentinaFeared || score >= THREAT.beaten),
  );
  return enemy?.nation ?? null;
}

export function runThreat(state: ConquestState): ConquestState {
  const enemy = threatTo(state);
  if (!enemy) return state;
  const [rng, rolled] = stepRng(state);
  return rng() < THREAT.chance ? launchAt(rolled, enemy) : rolled;
}
