import { describe, expect, it } from 'vitest';
import {
  LAB_CELL,
  STORY_IDS,
  TECHNOLOGIES,
  WORLD_CARDS,
  applyWorldAction,
  capitalCell,
  endConquestTurn,
  openStories,
  parseConquestSave,
  tiesWith,
} from '../../conquest/index.js';
import type { ConquestState, ConquestTrade, OpenStory, WorldCard } from '../../conquest/index.js';
import { dealTurnCards } from '../../conquest/world/cards/index.js';
import { plantGang } from '../../conquest/world/turf.js';
import { MOMENTS } from '../../conquest/world/cards/moments/index.js';
import { ZONES, raiseRival } from '../../conquest/world/group.js';
import { TRADE_ENCOUNTERS } from '../../conquest/world/cards/trades.js';
import { answered, civilianGame, presidentGame, rich, withAtom, withWorldPart } from './helpers.js';

const CORDOBA = capitalCell('14');
const SANTA_FE = capitalCell('82');
const loan = (state: ConquestState, part: Partial<OpenStory> = {}): OpenStory => ({
  card: 'friend_workshop',
  cell: SANTA_FE,
  since: state.turn,
  due: state.turn + 4,
  ...part,
});
const answerOf = (id: string, option: string) =>
  WORLD_CARDS.find((card) => card.id === id)!.options.findIndex((o) => o.id === option);
const play = (state: ConquestState, card: WorldCard, option: string): ConquestState =>
  applyWorldAction(withWorldPart(state, { cards: [card] }), {
    type: 'answer',
    choice: answerOf(card.id, option),
  });
const cardIds = (state: ConquestState) => state.world!.cards.map(({ id }) => id);

/** Closes turns, leaving every other card aside, until a card is on the table. */
function waitFor(state: ConquestState, id: string, turns: number): ConquestState | null {
  let next = answered(state);
  for (let i = 0; i < turns; i++) {
    next = endConquestTurn(next);
    if (cardIds(next).includes(id)) return next;
    next = answered(next);
  }
  return null;
}

describe('stories that come back', () => {
  const lent = play(rich(answered(civilianGame())), { id: 'old_friend', cell: SANTA_FE }, 'lend');

  it('leave a thread open and tell its end when the time comes, once', () => {
    expect(openStories(lent)).toEqual([loan(lent)]);
    const told = waitFor(lent, 'friend_workshop', 4)!;
    expect(told.turn).toBe(lent.turn + 4);
    expect(told.world!.cards.find(({ id }) => id === 'friend_workshop')!.cell).toBe(SANTA_FE);
    expect(openStories(told)).toEqual([]);
  });

  it('can be found out sooner by going back to the place', () => {
    const later = withWorldPart(lent, {
      hero: { cell: CORDOBA, moves: 60 },
      stories: [loan(lent, { since: lent.turn - 1 })],
    });
    const back = applyWorldAction(later, { type: 'walk', to: SANTA_FE });
    expect(cardIds(back)).toEqual(['friend_workshop']);
    expect(openStories(back)).toEqual([]);
  });

  it('wait for room on the table instead of getting lost', () => {
    const busy = withWorldPart(lent, {
      cards: [
        { id: 'market_queue', cell: CORDOBA },
        { id: 'old_friend', cell: CORDOBA },
      ],
      stories: [loan(lent, { due: lent.turn })],
    });
    expect(openStories(dealTurnCards(busy))).toHaveLength(1);
  });

  it('never push aside what cannot wait, such as a vote', () => {
    const state = answered(civilianGame());
    const deputy = {
      ...withWorldPart(state, { stories: [loan(lent, { due: 2 })] }),
      turn: 2,
      player: { ...state.player, office: 'diputado' as const },
    };
    const opened = dealTurnCards(deputy);
    expect(cardIds(opened).slice(0, 2)).toEqual(['bill_vote', 'friend_workshop']);
    expect(opened.world!.chamber).toBe('diputados');
  });

  it('are forgotten when they no longer concern the player', () => {
    const state = withWorldPart(answered(civilianGame()), {
      stories: [loan(lent, { card: 'truce_talks', due: 1 })],
    });
    const after = dealTurnCards(state);
    expect(openStories(after)).toEqual([]);
    expect(cardIds(after)).not.toContain('truce_talks');
  });

  it('are all reachable, and every promise of news has its card', () => {
    const promised = WORLD_CARDS.flatMap(({ options }) =>
      options.flatMap(({ leadsTo }) => (leadsTo ? [leadsTo.card] : [])),
    );
    expect([...new Set(promised)].sort()).toEqual([...STORY_IDS].sort());
  });

  it('survive a save, which may also come from before they existed', () => {
    const reload = (state: ConquestState) => parseConquestSave(JSON.parse(JSON.stringify(state)));
    expect(reload(lent)!.game.world!.stories).toEqual(openStories(lent));
    const { stories: _stories, ...old } = lent.world!;
    expect(reload({ ...lent, world: old })).not.toBeNull();
    expect(reload(withWorldPart(lent, { stories: [loan(lent, { card: 'market_queue' })] }))).toBeNull();
    expect(reload(withWorldPart(lent, { stories: [loan(lent, { card: 'nation_thanks' })] }))).toBeNull();
    expect(reload(withWorldPart(lent, { stories: [loan(lent, { cell: -1 })] }))).toBeNull();
  });
});

describe('what an answer announces', () => {
  const president = rich(presidentGame());
  const about = (id: string): WorldCard => ({ id, cell: CORDOBA, nation: 'br' });

  it('is what happens to the relation and the quarrel', () => {
    const before = tiesWith(president, 'br');
    expect(tiesWith(play(president, about('nation_disaster'), 'send_help'), 'br').relation).toBe(
      before.relation + 22,
    );
    const cross = play(president, about('nation_complaint'), 'answer_back');
    expect(tiesWith(cross, 'br').tension).toBe(before.tension + 1);
    expect(tiesWith(play(cross, about('nation_complaint'), 'apologize'), 'br').tension).toBe(before.tension);
  });

  it('is the science it gives and the force it sends', () => {
    const { progress } = president.world!.research;
    expect(play(president, about('lab_visit'), 'fund_labs').world!.research.progress).toBe(progress + 7);
    const sent = play(president, about('attack_bomb'), 'send_rescue');
    expect(sent.log.at(-1)).toMatchObject({ kind: 'world', news: 'dispatched', unit: 'police' });
  });
});

describe('cards that come up on their own', () => {
  const withTech = (state: ConquestState) =>
    withWorldPart(state, {
      research: { done: TECHNOLOGIES.map(({ id }) => id), current: null, progress: 0 },
    });
  const chairing = (state: ConquestState): ConquestState => ({
    ...state,
    player: { ...state.player, party: 'pj' },
    politics: { ...state.politics!, section: { party: 'pj', chairs: true, readyAt: 1 } },
  });
  const inOffice = (office: ConquestState['player']['office']) => {
    const state = answered(civilianGame());
    return { ...state, player: { ...state.player, office } };
  };
  const unit = (side: 'state' | 'rebels' | 'resistance', type: 'infantry' | 'rebels', strength = 7) => ({
    id: 900,
    side,
    type,
    cell: CORDOBA + 1,
    strength,
    moves: 0,
    hasFought: false,
  });
  const commoner = withTech(withWorldPart(inOffice('civilian'), { hero: { cell: CORDOBA, moves: 9 } }));
  const outlaw = withWorldPart(commoner, { outlaw: true, units: [unit('resistance', 'rebels')] });
  const stranded = { ...unit('state', 'infantry'), cell: capitalCell('46') + 6 };
  const president = withTech(presidentGame());
  const won = {
    turn: president.turn,
    kind: 'world',
    news: 'clash_won',
    province: '14',
    unit: 'rebels',
  } as const;
  const indebted = (state: ConquestState) => withWorldPart(rich(state, 0), { debt: 20 });
  const withInflation = (state: ConquestState): ConquestState => ({
    ...state,
    economy: { ...state.economy!, inflation: 150 },
  });
  const situations: ConquestState[] = [
    ...(['concejal', 'intendente', 'gobernador', 'diputado'] as const).map(inOffice),
    withWorldPart(commoner, {
      wars: [{ nation: 'cl', since: 1, score: 0 }],
      decrees: { curfew: 9, mobilization: 9 },
      official: 'other',
      scars: [{ kind: 'bomb', cell: CORDOBA, until: 9 }],
      units: [unit('state', 'infantry'), { ...unit('rebels', 'rebels'), id: 901 }],
    }),
    {
      ...commoner,
      provinces: { ...commoner.provinces, '14': { ...commoner.provinces['14']!, force: 'rebels' } },
    },
    { ...withWorldPart(president, { units: [stranded] }), log: [...president.log, won] },
    withWorldPart(president, { units: [unit('rebels', 'rebels')] }),
    outlaw,
    ...(['cartel', 'guerrilla'] as const).map((kind) =>
      withWorldPart(outlaw, { group: { kind, name: 'La Prueba', zones: [ZONES[0]!] } }),
    ),
    ...[commoner, president].map((state) => raiseRival(state, ZONES[0]!, 1)),
    { ...commoner, player: { ...commoner.player, renown: 60, funds: 300 } },
    {
      ...commoner,
      turn: 20,
      provinces: { ...commoner.provinces, '14': { ...commoner.provinces['14']!, unrest: 100 } },
    },
    ...(['civilian', 'intendente'] as const).map((office) => withInflation(indebted(inOffice(office)))),
    withInflation(rich(commoner, 60)),
    ...['70', '82'].map((id) =>
      rich(withWorldPart(commoner, { hero: { cell: capitalCell(id), moves: 9 } }), 100),
    ),
    chairing(commoner),
    inOffice('senador'),
    ...[commoner, inOffice('intendente'), president].map((state) => plantGang(state, '14', 2)),
    indebted(plantGang(commoner, '14', 2)),
    ...[5, 40].map((respect) => withWorldPart(commoner, { jail: { until: 9, respect } })),
    withWorldPart(outlaw, {
      jail: { until: 9, respect: 40 },
      group: { kind: 'cartel', name: 'La Prueba', zones: [] },
    }),
    withAtom(withWorldPart(commoner, { hero: { cell: LAB_CELL, moves: 9 } }), {
      alarm: 60,
      progress: 20,
      soot: 45,
      lost: ['fr'],
    }),
    withAtom(president, { soot: 45 }),
    withAtom(president, { bombs: 5, soot: 3 }),
  ];

  it('all have a moment, and a sound one', () => {
    for (const { id, arise } of MOMENTS) {
      const occasions = situations.map(arise).filter((occasion) => occasion !== null);
      expect(occasions.length, id).toBeGreaterThan(0);
      for (const { weight, ...card } of occasions) {
        expect(weight, id).toBeGreaterThan(0);
        const saved = withWorldPart(president, { cards: [{ id, ...card }] });
        expect(parseConquestSave(JSON.parse(JSON.stringify(saved))), id).not.toBeNull();
      }
    }
  });

  it('do not reach a quiet country without inventions, offices or armies', () => {
    const quiet = withWorldPart(inOffice('civilian'), { units: [] });
    expect(MOMENTS.filter(({ arise }) => arise(quiet)).map(({ id }) => id)).toEqual([]);
  });

  it('tell of a first time only once a game', () => {
    let state = withWorldPart(commoner, { units: [] });
    const trains = Array.from({ length: 40 }, () => {
      state = dealTurnCards(answered({ ...state, turn: state.turn + 1 }));
      return cardIds(state).includes('train_is_back');
    });
    expect(trains.filter(Boolean)).toHaveLength(1);
  });

  it('never take the last soldier of a column', () => {
    const column = { ...unit('state', 'infantry', 1), side: 'state' as const };
    const state = withWorldPart(president, { units: [column] });
    const after = play(state, { id: 'column_no_supplies', cell: column.cell }, 'tighten_belts');
    expect(after.world!.units).toHaveLength(1);
  });
});

describe('meetings of a trade', () => {
  it('wait only for whoever has it', () => {
    const state = answered(civilianGame());
    const spots = ['city', 'port', 'oil', 'base', 'border', 'farm', 'university'] as const;
    const meets = (path: ConquestTrade, index: number) =>
      spots.some((kind) =>
        TRADE_ENCOUNTERS[index]!.when!(
          { ...state, player: { ...state.player, path } },
          { cell: CORDOBA, kind, terrain: 'plain' },
        ),
      );
    TRADE_ENCOUNTERS.forEach(({ id }, index) => {
      const trade = id.split('_')[0] as ConquestTrade;
      expect(meets(trade, index), id).toBe(true);
      expect(meets(trade === 'worker' ? 'doctor' : 'worker', index), id).toBe(false);
    });
  });
});
