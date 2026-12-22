import { fireEvent, screen, within } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { applyWorldEffect, getCard, initGame } from '@republica/game-engine';
import type { GameOverReason } from '@republica/game-engine';
import { changeLanguage } from '../../lib/i18n.js';
import { useGameStore } from '../../stores/gameStore.js';
import { SWING_POOL } from '../../components/congress/legislators.js';
import { SwingPanel } from '../../features/game/congress/SwingPanel.js';
import { CongressSession } from '../../features/game/CongressSession.js';
import { DecisionDiary } from '../../features/game/DecisionDiary.js';
import { TutorialOverlay } from '../../features/game/TutorialOverlay.js';
import { WorldSection } from '../../features/game/variables/world/WorldSection.js';
import GameOverScreen from '../../features/game-over/GameOverScreen.js';
import HistoryScreen from '../../features/history/HistoryScreen.js';
import PresidentSelectScreen from '../../features/president-select/PresidentSelectScreen.js';
import { playClassicRun, readableTexts, renderScreen, textsOf } from './support/classicRun.js';
import { spanishLeftovers } from './support/spanishLeftovers.js';

const session = vi.hoisted(() => ({ seed: 0, user: null as { id: string; email: string } | null }));

vi.mock('@gsap/react', () => ({ useGSAP: Object.assign(vi.fn(), { headless: true }) }));
vi.mock('../../lib/runTicket.js', async (original) => ({
  ...(await original<typeof import('../../lib/runTicket.js')>()),
  requestRunTicket: async () => ({ ticket: { id: 'ticket', seed: session.seed }, error: null }),
}));
vi.mock('../../hooks/useAuth.js', () => ({ useAuth: () => ({ user: session.user }) }));
vi.mock('../../features/history/useAchievements.js', () => ({
  useAchievements: () => ({
    data: [
      {
        scenarioId: 'corralito_2001',
        labelKey: 'scenario.corralito_2001.label',
        tier: 'won',
        bestScore: 4200,
      },
      { scenarioId: 'malvinas_1982', labelKey: 'scenario.malvinas_1982.label', tier: 'played', bestScore: 0 },
      { scenarioId: 'campo_2008', labelKey: 'scenario.campo_2008.label', tier: 'locked', bestScore: 0 },
    ],
  }),
}));
vi.mock('../../features/history/useRunHistory.js', () => ({
  useRunHistory: () => ({
    isLoading: false,
    data: [
      {
        id: 'run',
        difficulty: 'hard',
        turns_survived: 47,
        created_at: '2026-12-01T12:00:00Z',
        game_over_reason: 'election_loss',
        score: 1200,
        is_win: false,
        run_events: [{ turn_number: 1, card_id: 'eco_001', choice_index: 1 }],
      },
    ],
  }),
}));

const initialStore = useGameStore.getState();

beforeAll(() => changeLanguage('en'));
afterAll(() => changeLanguage('es'));
afterEach(() => {
  session.user = null;
  useGameStore.setState(initialStore, true);
});

function expectEnglish(texts: string[]) {
  expect(texts.length).toBeGreaterThan(0);
  expect(spanishLeftovers(texts)).toEqual([]);
}

describe('classic mode in English', () => {
  it('has a detector that catches Spanish and accepts Argentine names', () => {
    expect(spanishLeftovers(['Turno actual: 3', 'Diario', 'Cerrar', 'Sin cambios'])).toHaveLength(4);
    expect(spanishLeftovers(['Axel Kicillof', 'Casa Rosada', 'Santiago del Estero', 'Diary'])).toEqual([]);
  });

  it('shows every president in English', () => {
    renderScreen(<PresidentSelectScreen />);
    const roster = within(screen.getByRole('list', { name: 'Who will govern?' }));
    const texts = roster.getAllByRole('button').flatMap((face) => {
      fireEvent.click(face);
      return readableTexts(document.body);
    });
    expect(texts).toContain('The Chainsaw');
    expectEnglish(texts);
  });

  it.each([
    { seed: 100, difficulty: 'easy', presidentId: 'nestor', scenarioId: null },
    { seed: 103, difficulty: 'crisis', presidentId: 'del_cano', scenarioId: null },
    { seed: 7, difficulty: 'normal', presidentId: 'populista', scenarioId: 'malvinas_1982' },
  ] as const)('plays a $difficulty run as $presidentId in English', { timeout: 60_000 }, async (run) => {
    session.seed = run.seed;
    const texts = await playClassicRun(run);
    expect(useGameStore.getState().gameState!.isGameOver).toBe(true);
    expect(texts).toContain('The Republic Gazette');
    expectEnglish(texts);
  });

  it.each<GameOverReason>([
    'hyperinflation',
    'popularityCollapse',
    'socialCollapse',
    'bankrupt',
    'impeachment',
    'election_loss',
    'term_complete',
    'deflation_spiral',
    'nuclear_annihilation',
    'military_defeat',
    'assassinated',
  ])('prints the %s newspaper and share image in English', (gameOverReason) => {
    const gameState = { ...initGame('normal', 1), turn: 22, isGameOver: true, gameOverReason };
    useGameStore.setState({ gameState });
    expectEnglish(textsOf(<GameOverScreen />));
  });

  it('explains the game in English', () => {
    for (let tutorialStep = 0; tutorialStep < 5; tutorialStep++) {
      useGameStore.setState({ tutorialComplete: false, tutorialStep });
      expectEnglish(textsOf(<TutorialOverlay />));
    }
  });

  it('negotiates in Congress in English', () => {
    const law = getCard('law_003');
    expectEnglish(
      textsOf(
        <CongressSession
          card={law}
          gameState={initGame('normal', 1)}
          presidentId="populista"
          onComplete={vi.fn()}
        />,
      ),
    );
    const tally = { chamber: 'senado', yes: 30, no: 20, abstain: 2, required: 37 } as never;
    for (const sen of SWING_POOL)
      expectEnglish(
        textsOf(
          <SwingPanel
            sen={sen}
            swingIdx={0}
            swingCount={1}
            tally={tally}
            seats={[]}
            seatVotes={[]}
            onChoice={vi.fn()}
          />,
        ),
      );
  });

  it('describes the pandemic, the war and the world in English', () => {
    const pandemic = initGame('normal', 1, 'en', 'pandemia_2020').world;
    const war = applyWorldEffect(initGame('normal', 1, 'en', 'malvinas_1982'), { tradeDeal: 'china' }).world;
    expectEnglish(textsOf(<WorldSection world={pandemic} />));
    expectEnglish(textsOf(<WorldSection world={war} />));
  });

  it('keeps the diary in English', () => {
    const history = [
      { turn: 1, cardId: 'eco_001', choiceIndex: 0, effectsApplied: {}, crisisTriggered: 'debtCrisis' },
      { turn: 2, cardId: 'eco_002', choiceIndex: 0, effectsApplied: { inflationDelta: 12 } },
    ] as never;
    useGameStore.setState({ gameState: { ...initGame('normal', 1), history } });
    expectEnglish(textsOf(<DecisionDiary isOpen onClose={vi.fn()} />));
  });

  it('lists past runs in English, with or without an account', () => {
    expectEnglish(textsOf(<HistoryScreen />));
    session.user = { id: 'alice', email: 'alice@example.test' };
    const { container } = renderScreen(<HistoryScreen />);
    expect(container.querySelector('summary')).toHaveTextContent('Hard — Turn 47');
    expect(container).toHaveTextContent('Hold rates and stimulate growth');
    expect(container).toHaveTextContent('12/1/2026');
    expectEnglish(readableTexts(container));
  });
});
