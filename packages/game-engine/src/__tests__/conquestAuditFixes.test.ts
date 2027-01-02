import { describe, expect, it } from 'vitest';
import {
  conquestActionError,
  createConquestGame,
  parseConquestSave,
  projectElection,
} from '../conquest/index.js';
import type { ConquestState, ConquestTrade } from '../conquest/index.js';
import { contest } from '../conquest/elections.js';
import { MAX_CHAPTERS, changeTrade } from '../conquest/life.js';
import { CARD_REGISTRY } from '../events/index.js';

const game = (options = {}): ConquestState =>
  createConquestGame(7, { playerName: 'Rocío', home: '50', ...options });
const reload = (state: unknown) =>
  parseConquestSave(JSON.parse(JSON.stringify({ game: state, record: null })));

describe('elections', () => {
  it('are never won without a party, whatever the swing', () => {
    const independent = game();
    expect(projectElection(independent, 'intendente').won).toBe(false);
    const results = Array.from(
      { length: 300 },
      (_, seed) => contest({ ...independent, seed }, 'intendente')[0].won,
    );
    expect(results).not.toContain(true);
  });
});

describe('a life of many trades', () => {
  it('still loads after more chapters than a save holds', () => {
    const trades: ConquestTrade[] = ['doctor', 'teacher'];
    let life = game({ world: true });
    for (let change = 0; change < MAX_CHAPTERS + 5; change++) {
      const rested = { ...life, turn: life.turn + 1, player: { ...life.player, funds: 500, renown: 50 } };
      life = changeTrade(rested, trades[change % 2]!);
    }
    expect(life.life!.chapters).toHaveLength(MAX_CHAPTERS);
    expect(reload(life)).not.toBeNull();
  });
});

describe('alliances', () => {
  it('are only signed with parties of the time', () => {
    const before = game({ scenarioId: 'malvinas_1982' });
    const member = { ...before, player: { ...before.player, party: 'pj' as const, funds: 500 } };
    expect(conquestActionError(member, { type: 'alliance', party: 'pro' })).toBe('bad_party');
    const now = game();
    const today = { ...now, player: { ...now.player, party: 'pj' as const, funds: 500 } };
    expect(conquestActionError(today, { type: 'alliance', party: 'pro' })).toBeNull();
  });
});

describe('broken saves', () => {
  it('are refused when they hold a measure nobody knows', () => {
    const state = game();
    const bills = [{ measure: 'free_lunch', due: 3 }];
    expect(reload({ ...state, economy: { ...state.economy, bills } })).toBeNull();
  });

  it('are refused, without throwing, when a list of the government is not one', () => {
    const state = createConquestGame(7, {
      playerName: 'Rocío',
      home: '02',
      scenarioId: 'libertad_avanza_2023',
      startAs: 'president',
      world: true,
    });
    const { presidency } = state;
    expect(reload(state)).not.toBeNull();
    for (const key of ['characters', 'activeCrises', 'activeShocks', 'history'])
      expect(
        reload({ ...state, presidency: { ...presidency, game: { ...presidency!.game, [key]: [null] } } }),
      ).toBeNull();
  });
});

it('promises no vote in Congress on cards that never hold one', () => {
  const choices = [...CARD_REGISTRY.values()].flatMap((card) => card.choices);
  expect(choices.length).toBeGreaterThan(500);
  expect(choices.some((choice) => 'requiresVote' in choice)).toBe(false);
});
