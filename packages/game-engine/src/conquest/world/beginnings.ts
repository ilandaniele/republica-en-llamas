import { shiftNation } from '../economy.js';
import { muster } from '../forces.js';
import { stepRng, withProvince } from '../support.js';
import type { ConquestState } from '../types.js';
import { shiftAtom, updateAtom } from './atom/state.js';
import { ERA_BEGINNINGS, SITUATIONS, SITUATION_IDS } from './beginningsData.js';
import type { Beginning, OpenTopic, SituationId } from './beginningsData.js';
import { FLASHPOINTS, isFreeTopic, openFlashpoint, weighNation } from './flashpoints.js';
import { CITIES } from './grid.js';
import { nearestZone, raiseRival, takeZone } from './group.js';
import { changeTies, nationsNow } from './nations.js';
import { logWorld, placeUnit } from './state.js';

const REBEL_GARRISON = 6;
const BAND_STRENGTH = 7;

export const isSituationId = (value: unknown): value is SituationId =>
  SITUATION_IDS.includes(value as SituationId);

function openTrouble(state: ConquestState, topic: OpenTopic): ConquestState {
  const [rng, rolled] = stepRng(state);
  const { kind, rival, stage } = topic;
  const nation = topic.nation ?? weighNation(nationsNow(rolled).filter(FLASHPOINTS[kind].starts), rng()).id;
  const trouble = { kind, nation, ...(rival && { rival }) };
  return isFreeTopic(rolled, trouble) ? openFlashpoint(rolled, trouble, stage) : rolled;
}

const cityCell = (id: string): number => CITIES.find((city) => city.id === id)!.cell;

/** The cartel already rules around these cities, with its people on the ground. */
function withCartel(
  state: ConquestState,
  { cities, bands }: NonNullable<Beginning['cartel']>,
): ConquestState {
  const [seat, ...others] = cities.map((id) => nearestZone(cityCell(id)));
  return others.reduce<ConquestState>(
    (next, cell) =>
      placeUnit(takeZone(next, 'rebels', cell), cell, {
        type: 'rebels',
        side: 'rebels',
        strength: BAND_STRENGTH,
      }),
    raiseRival(state, seat!, bands),
  );
}

/** Whoever plays from one of these provinces wakes up on the wrong side of the line, unless it is home. */
function withRebels(state: ConquestState, provinces: readonly string[]): ConquestState {
  return provinces
    .filter((id) => id !== state.player.home)
    .reduce<ConquestState>(
      (next, id) =>
        withProvince(next, id, (p) => ({ force: 'rebels', ...muster(p, REBEL_GARRISON, 'rebels') })),
      { ...state, warMode: true },
    );
}

function withStandoff(state: ConquestState, { nation, rival, rung }: NonNullable<Beginning['standoff']>) {
  const facing = updateAtom(state, { standoff: { nation, rival, rung, since: state.turn } });
  return logWorld(facing, 'brink', { nation, rival });
}

function begin(state: ConquestState, beginning: Beginning): ConquestState {
  const { nation, ties = {}, topics = [], alarm, standoff, cartel, rebels } = beginning;
  const related = Object.entries(ties).reduce(
    (next, [id, tie]) => changeTies(next, id, () => tie),
    nation ? shiftNation(state, nation) : state,
  );
  const troubled = topics.reduce(openTrouble, related);
  const alarmed = alarm ? shiftAtom(troubled, { alarm }) : troubled;
  const facing = standoff ? withStandoff(alarmed, standoff) : alarmed;
  const crossed = cartel ? withCartel(facing, cartel) : facing;
  return rebels ? withRebels(crossed, rebels) : crossed;
}

/** What was already going on in the era, or in the today the player picked. */
export function withBeginning(state: ConquestState, situation: SituationId | undefined): ConquestState {
  if (!state.world) return state;
  const { scenarioId } = state;
  const beginning = scenarioId ? ERA_BEGINNINGS[scenarioId] : situation && SITUATIONS[situation];
  return beginning ? begin(state, beginning) : state;
}
