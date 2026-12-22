import { describe, expect, it } from 'vitest';
import { parseClassicSave } from '../classicSave.js';
import { dailyChallengeConfig } from '../dailyChallenge.js';
import { drawNextCard, initGame } from '../gameLoop.js';
import { PRESS_ACTIONS, PRESS_COOLDOWN_TURNS, type PressAction } from '../media.js';
import { pressBlock, pressOptions } from '../press.js';
import {
  endTurn,
  replayRun,
  resolvePress,
  resolveTurn,
  type RunConfig,
  type RunDecision,
  type TurnDecision,
} from '../run.js';
import { isRunDecision, isTurnDecision, MAX_RANKED_RUN_DECISIONS } from '../runValidation.js';
import type { EventCard, GameState } from '../types.js';

const CONFIG: RunConfig = { seed: 1234, difficulty: 'normal', presidentId: 'massa' };

const start = ({ difficulty, seed, scenarioId, presidentId, careerStart }: RunConfig) =>
  initGame(difficulty, seed, 'es', scenarioId ?? undefined, presidentId, careerStart);

const press = (state: GameState, action: PressAction, crisisExpress = false) => {
  const card = drawNextCard(state);
  return resolvePress(state, card, { kind: 'press', cardId: card.id, action }, crisisExpress);
};

const cardDecision = (state: GameState, card: EventCard): TurnDecision =>
  card.isLaw
    ? { kind: 'congress', cardId: card.id, decisions: { actions: [], swingChoices: [] } }
    : { kind: 'choice', cardId: card.id, choiceIndex: state.turn % card.choices.length };

/** Plays to the end, taking a press action whenever the rules let it. */
function playWithPress(config: RunConfig) {
  let state = start(config);
  const decisions: RunDecision[] = [];
  while (!state.isGameOver) {
    const card = drawNextCard(state);
    const options = pressOptions(state, config.crisisExpress).filter(({ lacking }) => !lacking);
    const option = options[state.turn % Math.max(1, options.length)];
    if (option && !pressBlock(state, card)) {
      const decision: RunDecision = { kind: 'press', cardId: card.id, action: option.action };
      decisions.push(decision);
      state = resolvePress(state, card, decision, config.crisisExpress);
      expect(drawNextCard(state)).toBe(card);
    }
    const decision = cardDecision(state, card);
    decisions.push(decision);
    state = endTurn(resolveTurn(state, card, decision, config.crisisExpress).state, config.crisisExpress);
  }
  return { state, decisions };
}

function withPolitical(state: GameState, political: Partial<GameState['political']>): GameState {
  return { ...state, political: { ...state.political, ...political } };
}

describe('press actions', () => {
  it.each(PRESS_ACTIONS)('%s does exactly what it announced, and is not free', (action) => {
    for (const careerStart of [undefined, 'mayor'] as const) {
      const before = start({ ...CONFIG, ...(careerStart && { careerStart }) });
      const announced = pressOptions(before).find((option) => option.action === action)!;
      expect(announced.changes.some(({ isGood }) => isGood)).toBe(true);
      expect(announced.changes.some(({ isGood }) => !isGood)).toBe(true);
      const { media } = press(before, action);
      expect(media.lastPress).toMatchObject({ turn: 1, action, changes: announced.changes });
      expect(media.activeSpins).toMatchObject([
        {
          popularityMod: announced.aftermath.popularityPerTurn,
          turnsRemaining: announced.aftermath.turns,
        },
      ]);
    }
  });

  it('keeps moving approval for as many turns as announced, then stops', () => {
    const base = start({ ...CONFIG, careerStart: 'mayor' });
    let withPress = press(base, 'campaign');
    let plain = base;
    const gaps = [withPress.political.popularity - plain.political.popularity];
    for (let turn = 0; turn < 3; turn++) {
      const decide = (state: GameState) => {
        const card = drawNextCard(state);
        return endTurn(resolveTurn(state, card, { kind: 'choice', cardId: card.id, choiceIndex: 0 }).state);
      };
      withPress = decide(withPress);
      plain = decide(plain);
      gaps.push(withPress.political.popularity - plain.political.popularity);
    }
    expect(gaps).toEqual([8, 6, 4, 4]);
    expect(withPress.media.activeSpins).toEqual([]);
  });

  it('allows one action every few turns', () => {
    const acted = press(start(CONFIG), 'conference');
    const card = drawNextCard(acted);
    for (let elapsed = 0; elapsed < PRESS_COOLDOWN_TURNS; elapsed++)
      expect(pressBlock({ ...acted, turn: 1 + elapsed }, card)).toEqual({
        reason: 'cooldown',
        turns: PRESS_COOLDOWN_TURNS - elapsed,
      });
    expect(pressBlock({ ...acted, turn: 1 + PRESS_COOLDOWN_TURNS }, card)).toBeNull();
    expect(() => press(acted, 'transparency')).toThrow(/not available/);
  });

  it('is closed during the election and while Congress is in session', () => {
    const state = start(CONFIG);
    const card = drawNextCard(state);
    for (const turn of [37, 38, 39, 40])
      expect(pressBlock({ ...state, turn }, card)).toEqual({ reason: 'electoralBan' });
    for (const turn of [36, 41]) expect(pressBlock({ ...state, turn }, card)).toBeNull();
    const session = drawNextCard({ ...state, turn: 4 });
    expect(session.isLaw).toBe(true);
    expect(pressBlock({ ...state, turn: 4 }, session)).toEqual({ reason: 'congress' });
  });

  it('has to be paid in full', () => {
    const discredited = withPolitical(start(CONFIG), { mediaCredibility: 6 });
    const lacking = Object.fromEntries(pressOptions(discredited).map((o) => [o.action, o.lacking]));
    expect(lacking).toEqual({
      conference: 'mediaCredibility',
      campaign: 'mediaCredibility',
      blackout: 'mediaCredibility',
      transparency: null,
    });
    expect(() => press(discredited, 'conference')).toThrow(/not available/);
    const indebted = start(CONFIG);
    const maxed = { ...indebted, economic: { ...indebted.economic, publicDeficit: 97 } };
    expect(pressOptions(maxed).find((o) => o.action === 'campaign')?.lacking).toBe('publicDeficit');
  });

  it('costs more on harder difficulties and in Crisis Express', () => {
    const credibilityCost = (config: Partial<RunConfig>) =>
      pressOptions(start({ ...CONFIG, ...config }))
        .find((o) => o.action === 'conference')!
        .changes.find((c) => c.stat === 'mediaCredibility')!.delta;
    expect(credibilityCost({ difficulty: 'easy' })).toBe(-3);
    expect(credibilityCost({ difficulty: 'crisis' })).toBeCloseTo(-9.6);
    const drop = (crisisExpress: boolean) =>
      pressOptions(start(CONFIG), crisisExpress)
        .find((o) => o.action === 'blackout')!
        .changes.find((c) => c.stat === 'popularity')!.delta;
    expect(drop(true)).toBe(drop(false) * 1.5);
  });
});

describe('replaying runs with press actions', () => {
  it.each<[string, RunConfig]>([
    ['a classic run', CONFIG],
    ['a hard run', { ...CONFIG, difficulty: 'hard', seed: 77 }],
    ['a daily challenge', dailyChallengeConfig('2026-12-22', 'milei', 'es')],
    ['Crisis Express', { ...CONFIG, crisisExpress: true }],
    ['a scenario', { ...CONFIG, difficulty: 'hard', scenarioId: 'corralito_2001' }],
    ['a career', { ...CONFIG, careerStart: 'mayor' }],
  ])('reaches the same end in %s', (_name, config) => {
    const { state, decisions } = playWithPress(config);
    expect(decisions.some(({ kind }) => kind === 'press')).toBe(true);
    expect(replayRun(config, decisions)).toEqual(state);
    if (!config.careerStart) expect(decisions.length).toBeLessThanOrEqual(MAX_RANKED_RUN_DECISIONS);
    const save = { version: 1, config, ticketId: null, isCounterfactual: false, decisions };
    expect(parseClassicSave(save)?.decisions).toEqual(decisions);
  });

  it('rejects actions the player could not have taken', () => {
    const card = drawNextCard(start(CONFIG));
    const action: RunDecision = { kind: 'press', cardId: card.id, action: 'conference' };
    expect(replayRun(CONFIG, [action]).turn).toBe(1);
    expect(() => replayRun(CONFIG, [action, action])).toThrow(/not available/);
    expect(() => replayRun(CONFIG, [{ ...action, cardId: 'eco_001_other' }])).toThrow(/current card/);
    const { decisions } = playWithPress(CONFIG);
    expect(() => replayRun(CONFIG, [...decisions, action])).toThrow(/after game over/);
  });

  it('reads only known actions, and never as a decision that ends the turn', () => {
    const action = { kind: 'press', cardId: 'pol_001', action: 'conference' };
    expect(isRunDecision(action)).toBe(true);
    expect(isTurnDecision(action)).toBe(false);
    for (const unknown of ['win', 'toString', undefined, 1])
      expect(isRunDecision({ ...action, action: unknown })).toBe(false);
  });
});
