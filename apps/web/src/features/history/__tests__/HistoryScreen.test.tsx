import { fireEvent, render, screen } from '@testing-library/react';
import { LazyMotion, domAnimation } from 'framer-motion';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { es } from '@republica/game-engine';

const run = {
  id: 'run-1',
  difficulty: 'normal',
  turns_survived: 47,
  created_at: '2026-12-01T00:00:00Z',
  game_over_reason: 'election_loss',
  score: 1200,
  is_win: false,
  run_events: [
    { turn_number: 1, card_id: 'char_min_001', choice_index: 1 },
    { turn_number: 2, card_id: 'retired_card', choice_index: 0 },
  ],
};

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => es[key] ?? key }) }));
vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: () => ({ user: { id: 'alice' } }) }));
vi.mock('../useRunHistory.js', () => ({ useRunHistory: () => ({ data: [run], isLoading: false }) }));
vi.mock('../useAchievements.js', () => ({ useAchievements: () => ({ data: undefined }) }));

const { default: HistoryScreen } = await import('../HistoryScreen.js');

describe('HistoryScreen', () => {
  it('lists card titles instead of internal ids and no unreachable turn total', () => {
    render(
      <MemoryRouter>
        <LazyMotion features={domAnimation}>
          <HistoryScreen />
        </LazyMotion>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Turno 47/ }));
    expect(screen.getByText('CAPUTO PIDE AUDIENCIA → Opción B')).toBeInTheDocument();
    expect(screen.queryByText(/char_min_001|retired_card/)).toBeNull();
    expect(screen.queryByText(/\/50/)).toBeNull();
  });
});
