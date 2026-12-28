import { describe, expect, it } from 'vitest';
import {
  CONQUEST_CARDS,
  KNOWN_RENOWN,
  NOBODY_CARD_IDS,
  applyConquestAction,
  createConquestGame,
  endConquestTurn,
  isKnown,
  joinWorld,
  parseConquestSave,
  shiftOf,
} from '../../conquest/index.js';
import { simulateWorld } from '../../conquest/world/simulation.js';
import type { ConquestPlayer, ConquestState } from '../../conquest/index.js';

const classic = () => createConquestGame(3, { playerName: 'Vera', home: '14' });
const as = (player: Partial<ConquestPlayer>): ConquestState => {
  const game = classic();
  return { ...game, player: { ...game.player, ...player } };
};
const canHappen = (state: ConquestState, id: string) =>
  CONQUEST_CARDS.find((card) => card.id === id)!.fits!(state);

describe('cards that look at who the player is', () => {
  it('knows a face by its office or by its renown', () => {
    expect(isKnown(as({ renown: 0 }))).toBe(false);
    expect(isKnown(as({ renown: KNOWN_RENOWN }))).toBe(true);
    expect(isKnown(as({ renown: 0, office: 'concejal' }))).toBe(true);
  });

  it('sends businessmen and cameras only to somebody people know', () => {
    const nobody = as({ renown: 0, party: 'libertarios' });
    const figure = as({ renown: 30, party: 'libertarios' });
    for (const id of ['donor', 'media', 'scandal', 'protest', 'defector', 'news_eco_002', 'era_token']) {
      expect(canHappen(nobody, id), id).toBe(false);
      expect(canHappen(figure, id), id).toBe(true);
    }
  });

  it('gives a nobody the life of the neighbourhood, and stops once they are known', () => {
    for (const id of NOBODY_CARD_IDS) {
      expect(canHappen(as({ renown: 0 }), id), id).toBe(true);
      expect(canHappen(as({ renown: 40 }), id), id).toBe(false);
    }
    expect(canHappen(as({ renown: 0, party: 'libertarios' }), 'party_doorbell')).toBe(false);
  });

  it('tells beforehand what a shift will pay', () => {
    const worker = as({ path: 'worker' });
    const { pay } = shiftOf(worker)!;
    const worked = applyConquestAction(worker, { type: 'work' });
    expect(worked.player.funds - worker.player.funds).toBe(pay.funds);
    expect(shiftOf(as({ path: 'none' }))).toBeNull();
  });
});

describe('a story saved on the board of 40 turns', () => {
  it('goes on in the living world with everything it had', () => {
    const old = as({ funds: 33, renown: 12 });
    const joined = joinWorld(old);
    expect(joined.turnLimit).toBeUndefined();
    expect(joined.player).toEqual(old.player);
    expect(parseConquestSave(JSON.parse(JSON.stringify({ game: joined, record: null })))).not.toBeNull();
    expect(endConquestTurn(joined).turn).toBe(old.turn + 1);
  });

  it('leaves alone finished games and those already in the world', () => {
    const joined = joinWorld(classic());
    const finished = { ...classic(), isOver: true };
    expect(joinWorld(joined)).toBe(joined);
    expect(joinWorld(finished)).toBe(finished);
  });
});

describe('the deck of the living world', () => {
  const eventsOf = (character: string, seed: number) => {
    const dealt: { id: string; turn: number }[] = [];
    simulateWorld(seed, { character, turnLimit: 40 }, (state, _step, move) => {
      if (move.type === 'end_turn' && state.pendingEvent)
        dealt.push({ id: state.pendingEvent.cardId, turn: state.turn });
    });
    return dealt;
  };

  it('does not deal the same event again a few turns later', () => {
    for (const character of ['governor', 'neighbour', 'milei']) {
      const dealt = eventsOf(character, 5);
      expect(dealt.length).toBeGreaterThan(5);
      const soon = dealt.filter(({ id, turn }, index) =>
        dealt.slice(0, index).some((earlier) => earlier.id === id && turn - earlier.turn < 9),
      );
      expect(soon).toEqual([]);
    }
  });
});
