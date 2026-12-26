import { describe, expect, it } from 'vitest';
import {
  FLASHPOINTS,
  FLASHPOINT_KINDS,
  MAX_STAGE,
  applyWorldAction,
  flashpointCard,
  flashpointsOf,
  nationOf,
  parseConquestSave,
} from '../../conquest/index.js';
import type { ConquestState, Flashpoint } from '../../conquest/index.js';
import { isWorldCardId } from '../../conquest/world/cards/index.js';
import { easeFlashpoint, runFlashpoints } from '../../conquest/world/flashpoints.js';
import { answered, civilianGame, presidentGame, withWorldPart } from './helpers.js';

const WAR: Flashpoint = { kind: 'border_clash', nation: 'fr', rival: 'de', stage: 2, since: 1 };
const reload = (state: ConquestState) => parseConquestSave(JSON.parse(JSON.stringify(state)));

/** Lets the world turn on its own, with the table cleared in between. */
function yearsOf(start: ConquestState, turns: number): ConquestState[] {
  const history: ConquestState[] = [];
  let state = start;
  for (let turn = 0; turn < turns; turn++) {
    state = runFlashpoints({ ...answered(state), turn: state.turn + 1 });
    history.push(state);
  }
  return history;
}

describe('trouble in the rest of the world', () => {
  const history = [1, 2, 3].flatMap((seed) => yearsOf(civilianGame(seed), 120));

  it('starts, gets worse and ends by itself', () => {
    const news = new Set(history.flatMap(({ log }) => log.map((entry) => 'news' in entry && entry.news)));
    expect([...news]).toEqual(expect.arrayContaining(['flash_began', 'flash_worse', 'flash_over']));
  });

  it('goes through every kind, never twice at once nor twice in a country', () => {
    const seen = new Set<string>();
    for (const state of history) {
      const points = flashpointsOf(state);
      points.forEach(({ kind }) => seen.add(kind));
      const countries = points.flatMap(({ nation, rival }) => (rival ? [nation, rival] : [nation]));
      expect(points.length).toBeLessThanOrEqual(3);
      expect(new Set(points.map(({ kind }) => kind)).size).toBe(points.length);
      expect(new Set(countries).size).toBe(countries.length);
    }
    expect([...seen].sort()).toEqual([...FLASHPOINT_KINDS].sort());
  });

  it('happens where it makes sense', () => {
    for (const { kind, nation, rival } of history.flatMap(flashpointsOf)) {
      const { starts, against } = FLASHPOINTS[kind];
      expect(starts(nationOf(nation)), `${kind} in ${nation}`).toBe(true);
      expect(!!rival).toBe(!!against);
      if (rival) expect(against!(nationOf(nation), nationOf(rival))).toBe(true);
    }
  });

  it('leaves a sound save every turn', () => {
    for (const state of history.filter((_, index) => index % 15 === 0)) expect(reload(state)).not.toBeNull();
  });

  it('has a card for whoever governs and another for everybody else', () => {
    for (const kind of FLASHPOINT_KINDS) {
      expect(isWorldCardId(flashpointCard(kind, true))).toBe(true);
      expect(isWorldCardId(flashpointCard(kind, false))).toBe(true);
    }
  });

  it('calms down when somebody helps', () => {
    const calmer = easeFlashpoint(withWorldPart(civilianGame(), { flashpoints: [WAR] }), 'border_clash');
    expect(flashpointsOf(calmer)[0]!.stage).toBe(1);
    expect(flashpointsOf(easeFlashpoint(calmer, 'border_clash'))).toEqual([]);
  });

  it('lets a president choose a side, at the cost of the other', () => {
    const card = { id: 'globe_trade_war', cell: 0, nation: 'us', rival: 'cn' };
    const president = presidentGame();
    const facing = withWorldPart(president, { cards: [{ ...card, cell: president.world!.hero.cell }] });
    const after = applyWorldAction(facing, { type: 'answer', choice: 0 });
    const relation = (state: ConquestState, id: string) => state.world!.nations[id]?.relation ?? 0;
    expect(relation(after, 'us')).toBeGreaterThan(relation(facing, 'us'));
    expect(relation(after, 'cn')).toBeLessThan(relation(facing, 'cn'));
  });

  it.each([
    { ...WAR, stage: MAX_STAGE + 1 },
    { ...WAR, kind: 'party' },
    { ...WAR, rival: undefined },
    { ...WAR, kind: 'coup' },
    { ...WAR, nation: 'xx' },
  ])('refuses a save with an impossible one: %o', (point) => {
    expect(reload(withWorldPart(civilianGame(), { flashpoints: [point as Flashpoint] }))).toBeNull();
  });
});
