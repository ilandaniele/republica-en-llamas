import { describe, expect, it } from 'vitest';
import {
  createConquestGame,
  flashpointsOf,
  parseConquestSave,
  parseTodaysWorld,
  replayStory,
} from '../../conquest/index.js';
import type { ConquestOptions, TodaysWorld } from '../../conquest/index.js';
import { runFlashpoints } from '../../conquest/world/flashpoints.js';
import { answered } from './helpers.js';

const TODAY: TodaysWorld = {
  day: '2026-12-26',
  topics: [
    { kind: 'border_clash', nation: 'ru', rival: 'ua' },
    { kind: 'epidemic', nation: 'cd' },
    { kind: 'trade_war', nation: 'us', rival: 'cn' },
    { kind: 'canal_block', nation: 'om' },
  ],
};
const OPTIONS: ConquestOptions = {
  playerName: 'Prueba',
  home: '02',
  world: true,
  openingCard: true,
  character: 'mayor',
};
const start = (options: Partial<ConquestOptions> = {}, seed = 7) =>
  createConquestGame(seed, { ...OPTIONS, today: TODAY, ...options });

describe('the real news a game begins with', () => {
  it('has the first topics going on and the rest waiting', () => {
    const game = start();
    expect(flashpointsOf(game)).toEqual([
      { kind: 'border_clash', nation: 'ru', rival: 'ua', stage: 1, since: 1, real: true },
      { kind: 'epidemic', nation: 'cd', stage: 1, since: 1, real: true },
    ]);
    expect(game.world!.today).toEqual({ day: TODAY.day, topics: TODAY.topics.slice(2) });
    expect(game.log.filter((entry) => 'news' in entry && entry.news === 'flash_began')).toHaveLength(2);
  });

  it('brings what waits before inventing anything', () => {
    let state = start();
    const broke: string[] = [];
    for (let turn = 0; turn < 80; turn++) {
      const known = new Set(flashpointsOf(state).map(({ kind, since }) => `${kind}${since}`));
      state = runFlashpoints({ ...answered(state), turn: state.turn + 1 });
      for (const { kind, since, real } of flashpointsOf(state))
        if (!known.has(`${kind}${since}`)) broke.push(real ? `real ${kind}` : 'invented');
    }
    expect(broke.slice(0, 2).sort()).toEqual(['real canal_block', 'real trade_war']);
    expect(broke.slice(2)).not.toHaveLength(0);
    expect(broke.slice(2).every((origin) => origin === 'invented')).toBe(true);
    expect(state.world!.today!.topics).toEqual([]);
  });

  it('survives a save, and a game without it is the same as before', () => {
    const game = start();
    expect(parseConquestSave(JSON.parse(JSON.stringify(game)))?.game).toEqual(game);
    expect(createConquestGame(7, OPTIONS).world).not.toHaveProperty('today');
  });

  it('stays out of the games set in another era', () => {
    const { today: _today, ...old } = OPTIONS;
    const options = { ...old, scenarioId: 'convertibilidad' } as const;
    expect(createConquestGame(7, { ...options, today: TODAY })).toEqual(createConquestGame(7, options));
  });

  it('is replayed with the news it had', () => {
    const setup = { home: '02', warMode: false, character: 'mayor', scenarioId: null, situation: null };
    expect(replayStory(7, setup, [], TODAY).game.world!.flashpoints).toEqual(start().world!.flashpoints);
    expect(replayStory(7, setup, []).game.world!.flashpoints ?? []).toEqual([]);
  });
});

describe('reading the topics of a day', () => {
  it('accepts what the game can tell', () => {
    expect(parseTodaysWorld(JSON.parse(JSON.stringify(TODAY)))).toEqual(TODAY);
    expect(parseTodaysWorld({ day: TODAY.day, topics: [] })).toEqual({ day: TODAY.day, topics: [] });
  });

  it.each([
    ['no day', { topics: [] }],
    ['a day that is not a date', { day: 'today', topics: [] }],
    ['an unknown kind', { day: TODAY.day, topics: [{ kind: 'party', nation: 'us' }] }],
    ['an unknown country', { day: TODAY.day, topics: [{ kind: 'epidemic', nation: 'zz' }] }],
    ['a canal where there is none', { day: TODAY.day, topics: [{ kind: 'canal_block', nation: 'bo' }] }],
    ['a war with nobody', { day: TODAY.day, topics: [{ kind: 'border_clash', nation: 'ru' }] }],
    ['a war with itself', { day: TODAY.day, topics: [{ kind: 'border_clash', nation: 'ru', rival: 'ru' }] }],
    ['a kind twice', { day: TODAY.day, topics: [TODAY.topics[1], { kind: 'epidemic', nation: 'ug' }] }],
  ])('refuses %s', (_name, value) => {
    expect(parseTodaysWorld(value)).toBeNull();
  });
});
