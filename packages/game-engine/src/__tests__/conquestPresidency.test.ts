import { describe, expect, it } from 'vitest';
import {
  CONQUEST_CARDS,
  GRASSROOTS_CARD_IDS,
  NOBODY_CARD_IDS,
  PRESIDENCY_APPROVAL_BONUS,
  applyConquestAction,
  canChooseEventOption,
  conquestActionError,
  createConquestGame,
  en,
  endConquestTurn,
  es,
  presidentialCard,
  syncPresidency,
  turnPoints,
} from '../index.js';
import type { ConquestPlayer, ConquestState, GameState, PresidentialDecision } from '../index.js';

function newGame(seed = 7): ConquestState {
  return createConquestGame(seed, { playerName: 'Rocío', home: '50' });
}

function withPlayer(state: ConquestState, player: Partial<ConquestPlayer>): ConquestState {
  return { ...state, player: { ...state.player, ...player } };
}

function president(seed = 7): ConquestState {
  return syncPresidency(withPlayer(newGame(seed), { party: 'pj', office: 'presidente', renown: 80 }));
}

function withNation(state: ConquestState, update: (game: GameState) => GameState): ConquestState {
  return { ...state, presidency: { ...state.presidency!, game: update(state.presidency!.game) } };
}

function answerFor(state: ConquestState): PresidentialDecision {
  return presidentialCard(state)!.isLaw ? { congress: 'vote' } : { choice: 0 };
}

function partySupport(state: ConquestState): number {
  return Object.values(state.provinces).reduce((sum, p) => sum + p.support.pj, 0);
}

describe('conquest presidency', () => {
  it('builds a deterministic classic national government when the player becomes president', () => {
    const a = president();
    const b = president();
    expect(a.presidency?.game.turn).toBe(1);
    expect(a.presidency?.since).toBe(1);
    expect(a.presidency).toEqual(b.presidency);
    expect(president(8).presidency?.game.seed).not.toBe(a.presidency?.game.seed);
  });

  it('presents a classic card every turn while president', () => {
    let state = endConquestTurn({ ...president(), electionEvery: 99 });
    for (let turn = 0; turn < 3; turn += 1) {
      const card = presidentialCard(state);
      expect(card?.id).toBe(state.presidency!.cardId);
      expect(endConquestTurn(state)).toBe(state);
      state = applyConquestAction(state, { type: 'presidential_decision', decision: answerFor(state) });
      if (state.pendingEvent) {
        const choice = canChooseEventOption(state, 1) ? 1 : 0;
        state = applyConquestAction(state, { type: 'resolve_event', choice });
      }
      state = endConquestTurn(state);
    }
    expect(state.presidency!.game.history.length).toBe(3);
  });

  it('answers through the classic pipeline without spending action points', () => {
    const state = endConquestTurn(president());
    const card = presidentialCard(state)!;
    const resolved = applyConquestAction(
      { ...state, pendingEvent: null },
      { type: 'presidential_decision', decision: answerFor(state) },
    );
    expect(resolved.presidency!.cardId).toBeNull();
    expect(resolved.presidency!.game.history.at(-1)?.cardId).toBe(card.id);
    expect(resolved.actionPoints).toBe(state.actionPoints);
    expect(conquestActionError(resolved, { type: 'presidential_decision', decision: { choice: 0 } })).toBe(
      'no_presidency',
    );
    const bad: PresidentialDecision = card.isLaw ? { choice: 0 } : { choice: 99 };
    expect(conquestActionError(state, { type: 'presidential_decision', decision: bad })).toBe('bad_decision');
  });

  it('feeds approval back into party support and points', () => {
    const base = president();
    const approved = withNation(base, (g) => ({ ...g, political: { ...g.political, popularity: 85 } }));
    const disliked = withNation(base, (g) => ({ ...g, political: { ...g.political, popularity: 15 } }));
    expect(turnPoints(approved)).toBe(turnPoints(disliked) + PRESIDENCY_APPROVAL_BONUS);
    const afterApproved = endConquestTurn(approved);
    const afterDisliked = endConquestTurn(disliked);
    expect(partySupport(afterApproved)).toBeGreaterThan(partySupport(afterDisliked) + 24);
    expect(afterApproved.score).toBeGreaterThan(afterDisliked.score);
  });

  it('forces the player out of office when the national government collapses', () => {
    const collapsing = withNation(president(), (g) => ({
      ...g,
      economic: { ...g.economic, inflation: 5000 },
    }));
    const next = endConquestTurn(collapsing);
    expect(next.player.office).toBe('civilian');
    expect(next.presidency).toBeUndefined();
    expect(next.log).toContainEqual({ turn: 1, kind: 'ousted', reason: 'hyperinflation' });
    expect(partySupport(next)).toBeLessThan(partySupport(collapsing));
    expect(next.isOver).toBe(false);
  });

  it('drops the national government when the player leaves the presidency', () => {
    const governor = withPlayer(president(), { office: 'gobernador' });
    expect(syncPresidency(governor).presidency).toBeUndefined();
    expect(endConquestTurn(governor).presidency).toBeUndefined();
  });
});

describe('conquest grassroots deck', () => {
  const EVERYDAY = [...GRASSROOTS_CARD_IDS, ...NOBODY_CARD_IDS];

  function drawShare(player: Partial<ConquestPlayer>): number {
    let grassroots = 0;
    const seeds = 300;
    for (let seed = 1; seed <= seeds; seed += 1) {
      const drawn = endConquestTurn(withPlayer(newGame(seed), player));
      if (EVERYDAY.includes(drawn.pendingEvent!.cardId)) grassroots += 1;
    }
    return grassroots / seeds;
  }

  it('adds eight civilian and early-career cards with Spanish and English text', () => {
    expect(GRASSROOTS_CARD_IDS).toHaveLength(8);
    for (const card of CONQUEST_CARDS) {
      for (const part of ['title', 'body', 'a', 'b']) {
        const key = `conquest.card.${card.id}.${part}`;
        expect(es[key], key).toBeTruthy();
        expect(en[key], key).toBeTruthy();
      }
    }
  });

  it('draws a card every turn for a civilian', () => {
    let state = newGame(3);
    for (let turn = 0; turn < 8; turn += 1) {
      state = endConquestTurn(state);
      expect(state.pendingEvent).not.toBeNull();
      state = applyConquestAction(state, {
        type: 'resolve_event',
        choice: canChooseEventOption(state, 1) ? 1 : 0,
      });
    }
  });

  it('favours grassroots cards for low offices', () => {
    expect(drawShare({})).toBeGreaterThan(0.3);
    expect(drawShare({ party: 'pj', office: 'concejal' })).toBeGreaterThan(0.25);
    expect(drawShare({ party: 'pj', office: 'presidente' })).toBeLessThan(0.25);
  });
});
