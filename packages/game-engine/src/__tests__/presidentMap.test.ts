import { describe, expect, it } from 'vitest';
import { ALL_CARDS } from '../events/index.js';
import { initGame } from '../gameLoop.js';
import {
  CONQUEST_PROVINCE_IDS,
  CONQUEST_SCENARIOS,
  cardProvince,
  countryMood,
  presidentMap,
} from '../conquest/index.js';
import type { ConquestState } from '../conquest/index.js';
import type { GameState, TurnEvent } from '../types.js';

const CAPITAL = '02';
const RIO_NEGRO = '62';

function classicGame(changes: Partial<GameState> = {}): GameState {
  return { ...initGame('normal', 42), presidentId: 'milei', ...changes };
}

const withPolitics = (game: GameState, political: Partial<GameState['political']>): GameState => ({
  ...game,
  political: { ...game.political, ...political },
});

const decision = (cardId: string, effectsApplied: TurnEvent['effectsApplied'], turn = 1): TurnEvent => ({
  turn,
  cardId,
  choiceIndex: 0,
  effectsApplied,
});

const averageUnrest = ({ provinces }: ConquestState) =>
  Object.values(provinces).reduce((sum, { unrest }) => sum + unrest, 0) / 24;

describe('cardProvince', () => {
  it('places every classic card in a province of the map', () => {
    for (const { id } of ALL_CARDS) expect(CONQUEST_PROVINCE_IDS, id).toContain(cardProvince(id));
  });

  it('follows the place a card is about, whoever the president is', () => {
    expect(cardProvince('new_010')).toBe('30');
    expect(cardProvince('exp_milei_cosecha_temporal')).toBe(RIO_NEGRO);
    expect(cardProvince('exp_del_cano_cosecha_temporal_followup')).toBe(RIO_NEGRO);
    expect(cardProvince('provincia_tucuman_hospitales')).toBe('90');
    expect(cardProvince('pol_debate_1')).toBe(CAPITAL);
  });

  it('spreads social trouble over the country', () => {
    const places = ALL_CARDS.filter(({ category }) => category === 'social').map(({ id }) =>
      cardProvince(id),
    );
    expect(new Set(places).size).toBeGreaterThan(12);
  });
});

describe('presidentMap', () => {
  it('draws the same country for the same game and leaves the game alone', () => {
    const game = classicGame();
    const copy = structuredClone(game);
    expect(presidentMap(game, 'new_010')).toEqual(presidentMap(game, 'new_010'));
    expect(game).toEqual(copy);
  });

  it('marks the province of the card on the table', () => {
    expect(presidentMap(classicGame(), 'new_010').pendingEvent).toEqual({
      cardId: 'new_010',
      province: '30',
    });
    expect(presidentMap(classicGame()).pendingEvent).toBeNull();
  });

  it('gives more provinces to a popular president', () => {
    const won = (popularity: number) =>
      countryMood(presidentMap(withPolitics(classicGame(), { popularity }))).won;
    expect(won(90)).toBeGreaterThan(won(50));
    expect(won(5)).toBe(0);
  });

  it('heats up the streets when stability falls', () => {
    const unrest = (socialStability: number) =>
      averageUnrest(presidentMap(withPolitics(classicGame(), { socialStability })));
    expect(unrest(10)).toBeGreaterThan(unrest(80) + 15);
  });

  it('shows the real unrest of a province the classic game simulates', () => {
    const game = classicGame();
    game.world!.provinces.tucuman = 83;
    expect(presidentMap(game).provinces['90']!.unrest).toBe(83);
  });

  it('leaves the mark of a decision where it happened, and it fades', () => {
    const effects = { popularityDelta: -10, stabilityDelta: -10 };
    const before = presidentMap(classicGame({ turn: 2 }));
    const history = [decision('exp_milei_cosecha_temporal', effects)];
    const fresh = presidentMap(classicGame({ turn: 2, history }));
    const later = presidentMap(classicGame({ turn: 12, history }));
    const support = (map: ConquestState) => map.provinces[RIO_NEGRO]!.support.libertarios;
    expect(fresh.provinces[RIO_NEGRO]!.unrest).toBeGreaterThan(before.provinces[RIO_NEGRO]!.unrest);
    expect(support(fresh)).toBeLessThan(support(later));
    expect(support(later)).toBeLessThan(support(before));
    expect(fresh.provinces['10']).toEqual(before.provinces['10']);
  });

  it('starts a scenario from the vote and the president of its time', () => {
    const activeScenario = 'malvinas_1982';
    const map = presidentMap(classicGame({ activeScenario }));
    expect(map.player.party).toBe(CONQUEST_SCENARIOS[activeScenario].president.party);
    expect(map.scenarioId).toBe(activeScenario);
  });

  it('turns the angriest provinces into rebels when society collapses', () => {
    const game = withPolitics(classicGame({ isGameOver: true, gameOverReason: 'socialCollapse' }), {
      socialStability: 0,
    });
    const map = presidentMap(game, 'new_010');
    expect(map.warMode).toBe(true);
    expect(map.pendingEvent).toBeNull();
    expect(Object.values(map.provinces).some(({ force }) => force === 'rebels')).toBe(true);
    expect(map.provinces[CAPITAL]!.force).toBe('state');
  });

  it('loses the southern front with the war', () => {
    const game = classicGame();
    const war = {
      front: 'malvinas' as const,
      troops: 12,
      enemyStrength: 20,
      progress: 0,
      soldiersDead: 0,
      soldiersInjured: 0,
      turnsActive: 1,
    };
    const front = (progress: number) =>
      presidentMap({ ...game, world: { ...game.world!, war: { ...war, progress } } }).provinces['94']!;
    expect(front(0)).toMatchObject({ force: 'state', troops: 12 });
    expect(front(-60).force).toBe('foreign');
  });

  it('works with games saved before the provinces were simulated', () => {
    const { world: _world, ...old } = classicGame();
    expect(countryMood(presidentMap(old)).total).toBe(24);
  });
});
