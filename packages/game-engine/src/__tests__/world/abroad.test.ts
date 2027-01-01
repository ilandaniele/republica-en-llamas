import { describe, expect, it } from 'vitest';
import {
  ABROAD_RANKS,
  BORDERING_NATIONS,
  actError,
  actOdds,
  actsOffered,
  applyWorldAction,
  availableActions,
  canHeroGo,
  capitalCell,
  conquestActionError,
  endConquestTurn,
  foreignCityCell,
  heroReach,
  heroRoute,
  isHeroAbroad,
  lifeIn,
  nationAt,
  nationHere,
  provinceOf,
  rankIn,
  reachableProvinces,
  robberyChance,
  tiesWith,
} from '../../conquest/index.js';
import { isWorld } from '../../conquest/world/validate.js';
import type { AbroadLife, ActId, ConquestState } from '../../conquest/index.js';
import { answered, civilianGame, presidentGame, rich, withWorldPart } from './helpers.js';

const HOME = answered(rich(civilianGame()));
const PRESIDENT = answered(rich(presidentGame()));
const standing = (state: ConquestState, nation = 'uy', life: Partial<AbroadLife> = {}): ConquestState =>
  withWorldPart(state, {
    hero: { cell: foreignCityCell(nation)!, moves: 20 },
    abroad: { [nation]: { fame: 0, militancy: 0, attention: 0, ...life } },
  });
const LEADER: Partial<AbroadLife> = { fame: 100, militancy: 80, movement: 'centre', isResident: true };
const act = (state: ConquestState, id: ActId): ConquestState =>
  applyWorldAction(state, { type: 'act', act: id });
const endTurn = (state: ConquestState): ConquestState => endConquestTurn(answered(state));
const news = (state: ConquestState) =>
  state.log.flatMap((entry) => (entry.kind === 'world' ? [entry.news] : []));

describe('crossing the border', () => {
  it('reaches the city of every neighbour, by land and by air', () => {
    for (const nation of BORDERING_NATIONS) {
      expect(canHeroGo(HOME, foreignCityCell(nation)!)).toBe(true);
      expect(canHeroGo(PRESIDENT, foreignCityCell(nation)!)).toBe(true);
      expect(nationAt(foreignCityCell(nation)!)).toBe(nation);
    }
  });

  it('never leaves the country on the way between two provinces', () => {
    for (const province of ['50', '90', '94', '54', '34']) {
      const route = heroRoute(HOME, capitalCell(province))!;
      expect(route.path.every((cell) => nationAt(cell) === null)).toBe(true);
    }
  });

  it('arrives after some turns and can come back', () => {
    const there = foreignCityCell('uy')!;
    let state = withWorldPart(HOME, { hero: { cell: capitalCell('30'), moves: 20 } });
    state = applyWorldAction(state, { type: 'walk', to: there });
    for (let turn = 0; turn < 12 && state.world!.hero.cell !== there; turn++) state = endTurn(state);
    expect(nationHere(state)).toBe('uy');
    expect(canHeroGo(answered(state), capitalCell('30'))).toBe(true);
  });

  it('shows only the ground the player can get to this turn', () => {
    const near = withWorldPart(HOME, { hero: { cell: capitalCell('30'), moves: 20 } });
    for (const cell of heroReach(near).keys()) {
      const after = applyWorldAction(near, { type: 'walk', to: cell });
      expect(after.world!.hero.cell).toBe(cell);
    }
  });

  it('closes to whoever was thrown out and to an enemy', () => {
    const banned = withWorldPart(HOME, {
      abroad: { uy: { fame: 0, militancy: 0, attention: 0, bannedUntil: HOME.turn + 3 } },
    });
    const war = { nation: 'uy', since: 1 } as never;
    expect(canHeroGo(banned, foreignCityCell('uy')!)).toBe(false);
    expect(canHeroGo(banned, foreignCityCell('cl')!)).toBe(true);
    expect(canHeroGo(withWorldPart(HOME, { wars: [war] }), foreignCityCell('uy')!)).toBe(false);
  });
});

describe('being somebody in another country', () => {
  it('offers only what a foreigner can do there', () => {
    const offered = actsOffered(standing(HOME));
    expect(offered).toContain('meet_locals');
    expect(offered).toContain('seek_movement');
    expect(offered).not.toContain('meet_people');
    expect(offered).not.toContain('state_visit');
    expect(actsOffered(HOME)).not.toContain('meet_locals');
  });

  it('leaves the politics and the jobs of home at home', () => {
    const state = standing(HOME);
    expect(reachableProvinces(state)).toEqual([]);
    expect(conquestActionError(state, { type: 'work' })).toBe('out_of_reach');
    expect(robberyChance(state)).toBe(0);
    expect(() => availableActions(state)).not.toThrow();
  });

  it('makes a name, joins a movement and rises in it', () => {
    let state = standing(HOME, 'uy', { fame: 20 });
    expect(actError(standing(HOME), 'seek_movement')).toBe('needs_fame');
    expect(actError(state, 'militate_abroad')).toBe('needs_movement');
    state = act(state, 'seek_movement');
    const points = state.actionPoints;
    expect(state.world!.cards[0]).toMatchObject({ id: 'abroad_join', nation: 'uy' });
    state = applyWorldAction(state, { type: 'answer', choice: 1 });
    expect(lifeIn(state, 'uy').movement).toBe('centre');
    expect(state.actionPoints).toBe(points);
    for (let i = 0; i < 3; i++) state = act({ ...state, actionPoints: 4 }, 'militate_abroad');
    expect(rankIn(state, 'uy')).toBe('referent');
    expect(news(state)).toContain('abroad_referent');
    expect(Object.values(state.provinces)).toEqual(Object.values(HOME.provinces));
  });

  it('asks for residency, leadership and fame before the council', () => {
    expect(actError(standing(HOME, 'uy', { ...LEADER, isResident: false }), 'run_abroad')).toBe(
      'needs_residency',
    );
    expect(actError(standing(HOME, 'uy', { ...LEADER, militancy: 40 }), 'run_abroad')).toBe(
      'needs_leadership',
    );
    expect(actError(standing(HOME, 'uy', { ...LEADER, fame: 30 }), 'run_abroad')).toBe('needs_fame');
    expect(actOdds(standing(HOME, 'uy', LEADER), 'run_abroad')!).toBeGreaterThan(0.7);
  });

  it('can win a seat, the highest a foreigner gets', () => {
    const wins = Array.from({ length: 12 }, (_, i) =>
      act({ ...standing(HOME, 'uy', LEADER), seed: 1000 + i * 7919 }, 'run_abroad'),
    ).filter((state) => lifeIn(state, 'uy').hasSeat);
    expect(wins.length).toBeGreaterThan(0);
    expect(rankIn(wins[0]!, 'uy')).toBe('councillor');
    expect(wins[0]!.world!.cards[0]!.id).toBe('abroad_council_night');
    expect(ABROAD_RANKS.at(-1)).toBe('councillor');
  });

  it('draws half the attention with papers in order', () => {
    const without = act(standing(HOME), 'speak_abroad');
    const resident = act(standing(HOME, 'uy', { isResident: true }), 'speak_abroad');
    expect(lifeIn(resident, 'uy').attention).toBe(lifeIn(without, 'uy').attention / 2);
  });

  it('throws out whoever bothers too much, and says for how long', () => {
    const expelled = endTurn(standing(HOME, 'uy', { ...LEADER, attention: 100 }));
    expect(isHeroAbroad(expelled)).toBe(false);
    expect(provinceOf(expelled.world!.hero.cell)).not.toBeNull();
    expect(expelled.world!.cards.map(({ id }) => id)).toContain('abroad_deported');
    expect(rankIn(expelled, 'uy')).toBe('guest');
    expect(canHeroGo(answered(expelled), foreignCityCell('uy')!)).toBe(false);
    expect(news(expelled)).toContain('abroad_expelled');
  });

  it('forgets slowly whoever leaves', () => {
    const away = withWorldPart(standing(HOME, 'uy', { fame: 26, attention: 10, hasSeat: true }), {
      hero: HOME.world!.hero,
    });
    const later = endTurn(endTurn(away));
    expect(lifeIn(later, 'uy').fame).toBe(24);
    expect(lifeIn(later, 'uy').hasSeat).toBe(false);
  });
});

describe('a president on a visit', () => {
  it('warms relations, and only once in a while', () => {
    const before = standing(PRESIDENT, 'cl');
    const after = act(before, 'state_visit');
    expect(tiesWith(after, 'cl').relation).toBeGreaterThan(tiesWith(before, 'cl').relation);
    expect(actError({ ...after, actionPoints: 4 }, 'state_visit')).toBe('not_ready');
    expect(actError(before, 'work_abroad')).toBe('official_office');
    expect(lifeIn(act(before, 'speak_abroad'), 'cl').attention).toBe(0);
  });
});

describe('a saved life abroad', () => {
  it('loads, and refuses what makes no sense', () => {
    const good = standing(HOME, 'uy', LEADER).world!;
    expect(isWorld(good)).toBe(true);
    expect(isWorld({ ...good, abroad: undefined })).toBe(true);
    expect(isWorld({ ...good, abroad: { fr: good.abroad!.uy } })).toBe(false);
    expect(isWorld({ ...good, abroad: { uy: { ...good.abroad!.uy, fame: 900 } } })).toBe(false);
    expect(isWorld({ ...good, cards: [{ id: 'abroad_radio', cell: 2747 }] })).toBe(false);
  });
});
