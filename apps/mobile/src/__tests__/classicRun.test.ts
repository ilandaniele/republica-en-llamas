import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import {
  ALL_CARDS,
  es,
  initGame,
  resolveCongressSession,
  type CongressDecisions,
  type Difficulty,
} from '@republica/game-engine';
import { getCardContent } from '../lib/cardContent.js';
import { ACTION_LABELS, describeEffects, LEGISLATOR_NAMES } from '../lib/congressText.js';
import { translate } from '../lib/translate.js';
import { turnAfterRewind, useMobileGameStore } from '../stores/gameStore.js';

const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard', 'crisis'];
const MAX_TURNS = 80;
const store = () => useMobileGameStore.getState();

function playTurn(preferredChoice: number): string {
  const { gameState, currentCard } = store();
  assert.ok(gameState && currentCard);
  const content = getCardContent(gameState, currentCard);
  const visibleText = [content.title, content.body, ...content.details, ...content.choices.map((c) => c.text)];
  for (const text of visibleText) {
    assert.ok(!(text in es) && !text.includes('{{'), `Untranslated text on ${currentCard.id}: ${text}`);
  }
  if (currentCard.isLaw) {
    store().resolveCongressSession({ actions: [], swingChoices: [] });
  } else {
    const choice = content.choices[preferredChoice % content.choices.length];
    assert.ok(choice);
    store().selectChoice(currentCard.id, choice.index);
    store().confirmChoice();
  }
  store().advanceTurnAction();
  return currentCard.id;
}

function playToTheEnd(difficulty: Difficulty, seed: number): string[] {
  store().startNewGame(difficulty, seed);
  const cards: string[] = [];
  while (!store().gameState?.isGameOver && cards.length < MAX_TURNS) cards.push(playTurn(seed + cards.length));
  return cards;
}

describe('classic run on mobile', () => {
  beforeEach(() => store().resetGame());

  it('plays offline to a real ending on every difficulty', (t) => {
    t.mock.method(globalThis, 'fetch', () => assert.fail('The classic game must not use the network'));
    const playedCards = new Set<string>();
    for (const difficulty of DIFFICULTIES) {
      for (let seed = 1; seed <= 25; seed += 1) {
        playToTheEnd(difficulty, seed).forEach((id) => playedCards.add(id));
        const { gameState, currentCard } = store();
        assert.ok(gameState?.isGameOver && gameState.gameOverReason);
        assert.ok(Number.isFinite(gameState.score));
        assert.equal(currentCard, null);
      }
    }
    const lawIds = new Set(ALL_CARDS.filter((card) => card.isLaw).map((card) => card.id));
    assert.ok([...playedCards].some((id) => lawIds.has(id)), 'no law was played');
    assert.ok(playedCards.has('pol_debate_1'), 'no debate was played');
    assert.ok(playedCards.has('pol_election_result'), 'no election was played');
  });

  it('ignores a second decision while the turn is being resolved', () => {
    store().startNewGame('normal', 7);
    const card = store().currentCard;
    assert.ok(card);
    store().commitDecision({ kind: 'timeout', cardId: card.id });
    store().commitDecision({ kind: 'timeout', cardId: card.id });
    assert.equal(store().decisions.length, 1);
  });

  it('rewinds a lost run to the turn it promises', () => {
    playToTheEnd('crisis', 3);
    const promisedTurn = turnAfterRewind(store().decisions);
    store().rewindRun();
    assert.equal(store().gameState?.turn, promisedTurn);
    assert.equal(store().gameState?.isGameOver, false);
    playTurn(0);
    assert.equal(store().gameState?.turn, promisedTurn + 1);
  });
});

describe('congress texts', () => {
  it('describes every action, legislator and outcome in Spanish', () => {
    const state = initGame('normal', 11);
    const law = ALL_CARDS.find((card) => card.isLaw && card.law?.initiative !== 'opposition');
    assert.ok(law);
    const sessions: CongressDecisions[] = [
      { actions: ['radical'], swingChoices: [] },
      { actions: [], swingChoices: [], withdraw: true },
    ];
    for (const decisions of sessions) {
      const { status, effects } = resolveCongressSession(state, law, decisions);
      assert.ok(`congress.status.${status}` in es);
      assert.ok(!describeEffects(effects).includes('effect.'));
    }
    assert.equal(Object.keys(ACTION_LABELS).length, 5);
    assert.equal(Object.keys(LEGISLATOR_NAMES).length, 10);
    assert.equal(translate('congress.projection.short', { count: 3 }), '⚠ Faltan 3 votos');
  });
});
