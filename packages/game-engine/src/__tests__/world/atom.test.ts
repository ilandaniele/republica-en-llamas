import { describe, expect, it } from 'vitest';
import {
  ATOM_MOVES,
  LAB_CELL,
  TECHNOLOGIES,
  applyWorldAction,
  armedNations,
  atomError,
  atomOf,
  capitalCell,
  cellDistance,
  doseHere,
  endConquestTurn,
  isRuin,
  missingToLaunch,
  parseConquestSave,
  programmeHold,
  tiesWith,
  winterOf,
  worldActionError,
} from '../../conquest/index.js';
import type { Atom, AtomMove, ConquestState, WorldNews } from '../../conquest/index.js';
import { exchange, isAtTheButton, runStandoff, runThreat } from '../../conquest/world/atom/brink.js';
import { runFallout, runWinter } from '../../conquest/world/atom/fallout.js';
import { NUCLEAR_POWERS, spreadBomb } from '../../conquest/world/atom/powers.js';
import { runProgramme, testBomb } from '../../conquest/world/atom/programme.js';
import { seatCell } from '../../conquest/world/atom/state.js';
import { eraseCity, landMissile, launchAt, strikeNation } from '../../conquest/world/atom/strike.js';
import { answered, civilianGame, presidentGame, rich, withAtom, withWorldPart } from './helpers.js';

const CABA = capitalCell('02');
const CORDOBA = capitalCell('14');
const everyTech = { done: TECHNOLOGIES.map(({ id }) => id), current: null, progress: 0 };
const president = withReserves(withWorldPart(rich(presidentGame()), { research: everyTech }), 60);
const order = (state: ConquestState, move: AtomMove, nation?: string) =>
  applyWorldAction({ ...state, actionPoints: 3 }, { type: 'atom', move, ...(nation && { nation }) });
const news = (state: ConquestState): WorldNews[] =>
  state.log.flatMap((entry) => (entry.kind === 'world' ? [entry.news] : []));
const at = (state: ConquestState, cell: number) => withWorldPart(state, { hero: { cell, moves: 0 } });
const isSound = (state: ConquestState) => parseConquestSave(JSON.parse(JSON.stringify(state))) !== null;
/** The same moment with different luck. */
const lucks = (state: ConquestState, count = 60) =>
  Array.from({ length: count }, (_, i) => ({ ...state, rngStep: state.rngStep + i * 7 }));

function withReserves(state: ConquestState, foreignReserves: number): ConquestState {
  const { game, ...term } = state.presidency!;
  const economic = { ...game.economic, foreignReserves };
  return { ...state, presidency: { ...term, game: { ...game, economic } } };
}

describe('the Argentine programme', () => {
  it('is only for a president with the technology and the money', () => {
    expect(atomError(rich(civilianGame()), 'start')).toBe('not_president');
    expect(atomError(rich(presidentGame()), 'start')).toBe('needs_tech');
    expect(atomError(rich(president, 10), 'start')).toBe('needs_funds');
    expect(atomError(president, 'start')).toBeNull();
    const started = order(president, 'start');
    expect(atomOf(started).progress).toBe(0);
    expect(started.actionPoints).toBe(2);
    expect(atomError(started, 'start')).toBe('in_force');
  });

  it('takes years and eats the reserves', () => {
    const before = president.presidency!.game.economic.foreignReserves;
    let state = order(president, 'start');
    for (let turn = 0; turn < 10; turn++) state = runProgramme(state);
    expect(atomOf(state).progress).toBeLessThan(75);
    expect(state.presidency!.game.economic.foreignReserves).toBeLessThan(before);
  });

  it('stops halfway without a warhead design, and without reserves', () => {
    const done = everyTech.done.filter((id) => id !== 'warhead_design');
    const halfway = withAtom(withWorldPart(president, { research: { ...everyTech, done } }), {
      progress: 50,
    });
    expect(programmeHold(halfway)).toBe('no_design');
    expect(atomOf(runProgramme(halfway)).progress).toBe(50);
    expect(programmeHold(withAtom(withReserves(president, 2), { progress: 10 }))).toBe('no_reserves');
  });

  it('is found out sooner by whoever promised not to do it, and punished', () => {
    const secret = runProgramme(withAtom(president, { progress: 10, treaty: true }));
    const open = runProgramme(withAtom(president, { progress: 10, treaty: false }));
    expect(atomOf(secret).suspicion).toBeGreaterThan(atomOf(open).suspicion);
    const caught = runProgramme(withAtom(president, { progress: 10, suspicion: 97 }));
    expect(news(caught)).toContain('atom_exposed');
    expect(atomOf(caught).treaty).toBe(false);
    expect(tiesWith(caught, 'us').tension).toBeGreaterThanOrEqual(3);
  });

  it('rusts under another government until it is scrapped', () => {
    const inherited = withAtom(civilianGame(), { progress: 35, warheads: 2, tested: true });
    const rusting = runProgramme(inherited);
    expect(programmeHold(inherited)).toBe('no_president');
    expect(atomOf(rusting)).toMatchObject({ progress: 25, warheads: 2, tested: true });
    let state = rusting;
    for (let turn = 0; turn < 3; turn++) state = runProgramme(state);
    expect(atomOf(state)).toMatchObject({ progress: null, warheads: 0, tested: false });
    expect(news(state)).toContain('atom_dismantled');
  });

  it('opens within a few terms of study', () => {
    const cost = (id: string): number => {
      const { needs, cost: own } = TECHNOLOGIES.find((tech) => tech.id === id)!;
      return own + needs.reduce((sum, need) => sum + cost(need), 0);
    };
    expect(cost('enrichment')).toBeLessThanOrEqual(80);
    expect(cost('warhead_design')).toBeLessThanOrEqual(180);
  });

  it('may light the desert or only the laboratory', () => {
    const ready = withAtom(president, { progress: 100 });
    expect(atomError(withAtom(president, { progress: 60 }), 'test')).toBe('not_ready');
    const results = lucks(ready).map(testBomb);
    const worked = results.filter((state) => atomOf(state).tested);
    expect(worked.length / results.length).toBeGreaterThan(0.5);
    expect(worked.length).toBeLessThan(results.length);
    expect(atomOf(worked[0]!)).toMatchObject({ warheads: 1, suspicion: 100, treaty: false });
    expect(tiesWith(worked[0]!, 'fr').relation).toBeLessThan(tiesWith(ready, 'fr').relation);
    const failed = results.find((state) => !atomOf(state).tested)!;
    expect(news(failed)).toContain('atom_fizzled');
    expect(Object.values(atomOf(failed).fallout)[0]).toBeGreaterThan(0);
    expect(results.every(isSound)).toBe(true);
  });

  it('can be given up, and the world is grateful', () => {
    const armed = withAtom(president, { progress: 100, tested: true, warheads: 3, alarm: 50, treaty: false });
    const clean = order(armed, 'dismantle');
    expect(atomOf(clean)).toMatchObject({ progress: null, warheads: 0, treaty: true });
    expect(atomOf(clean).alarm).toBeLessThan(50);
    expect(tiesWith(clean, 'de').relation).toBeGreaterThan(tiesWith(armed, 'de').relation);
  });
});

describe('using the bomb', () => {
  const war = { nation: 'fr', since: president.turn, score: -40 };
  const armed = withAtom(
    { ...president, turn: president.turn + 6 },
    { warheads: 1, tested: true, alarm: 70 },
  );
  const desperate = withWorldPart(armed, { wars: [war], decrees: { mobilization: 99 } });

  it('needs everything to be true at once', () => {
    expect(missingToLaunch(president, 'fr')).toEqual([
      'warhead',
      'war',
      'long_war',
      'alarm',
      'mobilized',
      'cornered',
    ]);
    expect(missingToLaunch(desperate, 'fr')).toEqual([]);
    expect(atomError(desperate, 'launch', 'fr')).toBeNull();
    expect(atomError(armed, 'launch', 'fr')).toBe('not_justified');
    const winning = withWorldPart(desperate, { wars: [{ ...war, score: 40 }] });
    expect(missingToLaunch(winning, 'fr')).toEqual(['cornered']);
    expect(worldActionError(desperate, { type: 'atom', move: 'launch' })).toBe('bad_choice');
  });

  it('erases a capital, turns the world against Argentina and is answered', () => {
    const results = lucks(desperate).map((state) => order(state, 'launch', 'fr'));
    for (const after of results) {
      expect(atomOf(after)).toMatchObject({ warheads: 0, used: 1, lost: ['fr'], bombs: 1 });
      expect(tiesWith(after, 'br').relation).toBeLessThan(0);
      expect(isSound(after)).toBe(true);
    }
    const answers = results.filter((after) => atomOf(after).incoming?.nation === 'fr').length;
    expect(answers / results.length).toBeGreaterThan(0.75);
    expect(atomError(results[0]!, 'launch', 'fr')).toBe('bad_choice');
  });
});

describe('a missile on its way', () => {
  const warned = (state: ConquestState, cell = CORDOBA) =>
    withAtom(answered(state), { incoming: { nation: 'ru', cell } });

  it('gives one turn, and tells everyone in their own way', () => {
    const launched = launchAt(at(civilianGame(), CORDOBA), 'ru');
    expect(atomOf(launched).incoming?.nation).toBe('ru');
    expect(news(launched)).toContain('missile_launched');
  });

  it('kills whoever is still in the city when it lands', () => {
    const end = endConquestTurn(warned(at(civilianGame(), CORDOBA)));
    expect(end).toMatchObject({ isOver: true, player: { status: 'dead' } });
    expect(news(end)).toContain('vaporized');
    expect(end.world!.cards).toEqual([]);
    expect(isSound(end)).toBe(true);
  });

  it('kills a president too', () => {
    const end = landMissile(warned(at(president, CABA), CABA));
    expect(end).toMatchObject({ isOver: true, player: { status: 'dead' } });
    expect(isSound(end)).toBe(true);
  });

  it('can be survived below ground, better in a shelter of your own', () => {
    const below = (part: Partial<Atom>) =>
      lucks(withAtom(warned(at(civilianGame(), CORDOBA)), { isBelow: true, ...part }), 120)
        .map(landMissile)
        .filter(({ isOver }) => !isOver);
    const inSubway = below({});
    const inShelter = below({ refuge: CORDOBA });
    expect(inSubway.length).toBeGreaterThan(20);
    expect(inShelter.length).toBeGreaterThan(inSubway.length);
    expect(atomOf(inSubway[0]!)).toMatchObject({ isBelow: false, incoming: null });
    expect(atomOf(inSubway[0]!).dose).toBeGreaterThan(0);
  });

  it('spares whoever got out in time', () => {
    const away = landMissile(warned(at(civilianGame(), capitalCell('66'))));
    expect(away.isOver).toBe(false);
    expect(atomOf(away).ruins).toEqual([CORDOBA]);
  });

  it('takes people, barracks and neighbours with it', () => {
    const before = at(civilianGame(), capitalCell('78'));
    const after = eraseCity(before, CORDOBA, 'ru');
    const [was, is] = [before.provinces['14']!, after.provinces['14']!];
    expect(is.weight).toBeLessThan(was.weight / 2);
    expect(is.troops).toBeLessThan(was.troops);
    expect(is.unrest).toBe(100);
    expect(atomOf(after).fallout['14']).toBe(100);
    for (const id of was.adjacent) expect(atomOf(after).fallout[id]).toBeGreaterThan(0);
    expect(after.world!.units.every(({ cell }) => cellDistance(cell, CORDOBA) > 1)).toBe(true);
    expect(atomOf(after).dead).toBeGreaterThan(500);
    expect(after.world!.scenes.at(-1)).toMatchObject({ kind: 'nuke', at: CORDOBA });
    expect(isSound(after)).toBe(true);
  });

  it('leaves ruins for good, and the government moves', () => {
    const razed = eraseCity(at(civilianGame(), CORDOBA + 5), CABA, 'ru');
    expect(isRuin(razed, CABA)).toBe(true);
    expect(seatCell(razed)).toBe(CORDOBA);
    const inRuins = rich({ ...at(answered(razed), CABA), actionPoints: 3 });
    expect(worldActionError(inRuins, { type: 'act', act: 'meet_people' })).toBe('ruined');
    const searched = applyWorldAction(inRuins, { type: 'act', act: 'search_ruins' });
    expect(atomOf(searched).dose).toBeGreaterThan(atomOf(inRuins).dose);
    expect(worldActionError(at(inRuins, CORDOBA), { type: 'act', act: 'search_ruins' })).toBe('not_here');
  });
});

describe('radiation', () => {
  const poisoned = withAtom(at(civilianGame(), CORDOBA), { fallout: { '14': 90 } });

  it('kills whoever stays, and fades with the years', () => {
    let state = withAtom(poisoned, { dose: 60 });
    for (let turn = 0; turn < 6 && !state.isOver; turn++) state = runFallout(state);
    expect(news(state)).toContain('irradiated');
    let empty = at(poisoned, capitalCell('78'));
    for (let turn = 0; turn < 25; turn++) empty = runFallout(empty);
    expect(empty.isOver).toBe(false);
    expect(atomOf(empty).fallout).toEqual({});
  });

  it('is weaker with medicine and in a shelter', () => {
    const plain = doseHere(poisoned);
    expect(doseHere(withAtom(poisoned, { refuge: CORDOBA }))).toBeLessThan(plain);
    expect(doseHere(withWorldPart(poisoned, { research: everyTech }))).toBeLessThan(plain);
    expect(doseHere(at(poisoned, CABA))).toBe(0);
  });

  it('can be treated in a city', () => {
    const sick = rich({ ...answered(withAtom(at(civilianGame(), CORDOBA), { dose: 60 })), actionPoints: 3 });
    expect(atomOf(applyWorldAction(sick, { type: 'act', act: 'take_iodine' })).dose).toBe(35);
    const well = withAtom(sick, { dose: 0 });
    expect(worldActionError(well, { type: 'act', act: 'take_iodine' })).toBe('healthy');
  });
});

describe('the nuclear winter', () => {
  it('comes in stages with the number of bombs', () => {
    const stages = [0, 3, 4, 10, 18].map((bombs) => winterOf({ soot: bombs * 4 }));
    expect(stages).toEqual([0, 0, 1, 2, 3]);
  });

  it('starves the poorest, hurts the economy and ends one day', () => {
    const dark = withAtom(rich(civilianGame(), 0), { soot: 100, bombs: 30 });
    expect(
      lucks(dark)
        .map(runWinter)
        .some((state) => news(state).includes('starved')),
    ).toBe(true);
    const fed = lucks(rich(dark, 100)).map(runWinter);
    expect(fed.some(({ isOver }) => isOver)).toBe(false);
    expect(fed[0]!.economy!.inflation).toBeGreaterThan(dark.economy!.inflation);
    expect(atomOf(fed[0]!).dead).toBeGreaterThan(10_000);
    let state = rich(dark, 100);
    for (let turn = 0; turn < 70; turn++) state = runWinter(state);
    expect(atomOf(state).soot).toBe(0);
    expect(news(state).filter((id) => id === 'winter_over')).toHaveLength(1);
  });

  it('is half as hard with crops that need no sun', () => {
    const dark = withAtom(civilianGame(), { soot: 100 });
    const ready = withWorldPart(dark, { research: everyTech });
    const rise = (state: ConquestState) => runWinter(state).economy!.inflation - state.economy!.inflation;
    expect(rise(ready)).toBeLessThan(rise(dark));
  });
});

describe('the other countries', () => {
  const standoff = { nation: 'in', rival: 'pk', rung: 5, since: 1 };
  const edge = withAtom({ ...civilianGame(), turn: 20 }, { standoff, alarm: 80 });

  it('start with the nine that have it, and more may follow', () => {
    expect(armedNations(civilianGame())).toEqual([...NUCLEAR_POWERS]);
    const later = lucks(withAtom(civilianGame(), { alarm: 100 }), 200).map(spreadBomb);
    const joined = later.filter((state) => atomOf(state).newcomers.length);
    expect(joined.length).toBeGreaterThan(0);
    expect(joined.length).toBeLessThan(30);
    expect(NUCLEAR_POWERS).not.toContain(atomOf(joined[0]!).newcomers[0]);
  });

  it('only press the button at the very edge, with the world on edge and after many turns', () => {
    expect(isAtTheButton(edge)).toBe(true);
    expect(isAtTheButton(withAtom(edge, { alarm: 40 }))).toBe(false);
    expect(isAtTheButton(withAtom(edge, { standoff: { ...standoff, rung: 4 } }))).toBe(false);
    expect(isAtTheButton(withAtom(edge, { standoff: { ...standoff, since: 19 } }))).toBe(false);
    const ends = lucks(edge, 200).map(runStandoff);
    const fired = ends.filter((state) => atomOf(state).bombs);
    expect(fired.length).toBeGreaterThan(10);
    expect(fired.length).toBeLessThan(80);
  });

  it('answer each other, and may drag the whole world with them', () => {
    const wars = lucks(edge, 80).map((state) => exchange(state, 'in', 'pk'));
    expect(wars.every((state) => atomOf(state).lost.includes('pk') && !atomOf(state).standoff)).toBe(true);
    expect(wars.some((state) => atomOf(state).bombs === 1)).toBe(true);
    const worst = wars.reduce((a, b) => (atomOf(a).bombs > atomOf(b).bombs ? a : b));
    expect(winterOf(atomOf(worst))).toBeGreaterThanOrEqual(2);
    expect(news(worst)).toContain('winter_began');
    expect(wars.every(isSound)).toBe(true);
  });

  it('only aim at Argentina with a war, a reason and fear', () => {
    const war = { nation: 'gb', since: 10, score: 40 };
    const beaten = withWorldPart(edge, { wars: [war] });
    const hits = (state: ConquestState) =>
      lucks(state, 100).filter((one) => atomOf(runThreat(one)).incoming).length;
    expect(hits(beaten)).toBeGreaterThan(3);
    expect(hits(beaten)).toBeLessThan(35);
    expect(hits(edge)).toBe(0);
    expect(hits(withAtom(beaten, { alarm: 30 }))).toBe(0);
    expect(hits(withWorldPart(edge, { wars: [{ ...war, score: 0 }] }))).toBe(0);
    expect(hits(withWorldPart(edge, { wars: [{ ...war, nation: 'cl' }] }))).toBe(0);
  });

  it('bring their ash when they are next door', () => {
    const near = strikeNation(civilianGame(), 'cl');
    expect(Object.keys(atomOf(near).fallout).length).toBe(1);
    expect(atomOf(strikeNation(civilianGame(), 'jp')).fallout).toEqual({});
  });
});

describe('the cards of the bomb', () => {
  const facing = (id: string, state: ConquestState) =>
    withWorldPart(state, { cards: [{ id, cell: CORDOBA, nation: 'ru' }] });

  it('let the president stop the missile, if there is a shield', () => {
    const warned = withAtom(at(president, CORDOBA), { incoming: { nation: 'ru', cell: CORDOBA } });
    const shot = lucks(facing('bomb_incoming', warned)).map((state) =>
      applyWorldAction(state, { type: 'answer', choice: 2 }),
    );
    expect(shot.some((state) => !atomOf(state).incoming)).toBe(true);
    expect(shot.some((state) => atomOf(state).incoming)).toBe(true);
    const unshielded = withWorldPart(facing('bomb_incoming', warned), {
      research: { ...everyTech, done: [] },
    });
    expect(worldActionError(unshielded, { type: 'answer', choice: 2 })).toBe('needs_tech');
    expect(worldActionError(unshielded, { type: 'answer', choice: 3 })).toBe('no_warhead');
    const emptied = applyWorldAction(facing('bomb_incoming', warned), { type: 'answer', choice: 0 });
    expect(landMissile(emptied).isOver).toBe(false);
  });

  it('come up at the start of the turn for whoever is there', () => {
    const doomed = withAtom(answered(at(civilianGame(), CORDOBA)), {});
    const next = endConquestTurn(doomed);
    expect(next.turn).toBe(doomed.turn + 1);
    expect(LAB_CELL).toBeGreaterThan(0);
  });
});

describe('a save of the nuclear age', () => {
  it('still opens a game from before it', () => {
    const old = JSON.parse(JSON.stringify(civilianGame()));
    delete old.world.atom;
    const loaded = parseConquestSave(old)!.game;
    expect(atomOf(loaded).alarm).toBeGreaterThan(0);
    expect(endConquestTurn(answered(loaded)).world!.atom).toBeDefined();
  });

  it.each<Partial<Record<keyof Atom, unknown>>>([
    { alarm: 101 },
    { progress: -1 },
    { warheads: 99 },
    { newcomers: ['xx'] },
    { standoff: { nation: 'in', rival: 'pk', rung: 9, since: 1 } },
    { incoming: { nation: 'ru', cell: 3 } },
    { ruins: [1] },
    { fallout: { '99': 4 } },
    { dose: 'much' },
  ])('refuses %j', (part) => {
    expect(isSound(withAtom(civilianGame(), part as Partial<Atom>))).toBe(false);
  });

  it('knows every order', () => {
    const ready = withAtom(president, { progress: 40 });
    for (const move of ATOM_MOVES) expect(isSound(order(ready, move, 'fr')), move).toBe(true);
  });
});
