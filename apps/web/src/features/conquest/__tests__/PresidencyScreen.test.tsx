import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createConquestGame,
  drawNextCard,
  endConquestTurn,
  presidentialCard,
  syncPresidency,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import ConquestScreen from '../ConquestScreen.js';
import { useConquestStore } from '../conquestStore.js';

vi.mock('../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));
const CONGRESS_SESSION_TURN = 4;

vi.mock('@gsap/react', () => ({ useGSAP: vi.fn() }));

function president(seed: number): ConquestState {
  const game = createConquestGame(seed, { playerName: 'Ana', home: '50' });
  return syncPresidency({ ...game, player: { ...game.player, party: 'pj', office: 'presidente' } });
}

/** A president with this turn's classic card waiting and no conquest event in the way. */
function presidentWithCard(): ConquestState {
  return { ...endConquestTurn(president(1)), pendingEvent: null };
}

/** A president on a classic Congress session turn, where a bill is always drawn. */
function presidentWithBill(): ConquestState {
  const base = president(1);
  const game = { ...base.presidency!.game, turn: CONGRESS_SESSION_TURN };
  return { ...base, presidency: { ...base.presidency!, game, cardId: drawNextCard(game).id } };
}

function mount(game: ConquestState) {
  act(() => useConquestStore.setState({ game, selected: null }));
  return render(
    <MemoryRouter>
      <ConquestScreen />
    </MemoryRouter>,
  );
}

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  document.documentElement.classList.add('reduce-motion');
  await initI18n();
});

afterEach(cleanup);

describe('Conquest presidency', () => {
  it('shows the national indicators and answers the classic card', () => {
    const game = presidentWithCard();
    expect(presidentialCard(game)?.isLaw).toBeFalsy();
    mount(game);
    expect(screen.getByRole('heading', { name: 'Gobierno nacional' })).toBeInTheDocument();
    expect(screen.getByText('Aprobación')).toBeInTheDocument();
    expect(screen.queryByText(/card\.president/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Terminar turno' })).toBeDisabled();

    const dialog = screen.getByRole('dialog', { name: 'Decisión presidencial' });
    fireEvent.click(within(dialog).getAllByRole('button')[0]!);
    fireEvent.click(within(dialog).getByRole('button', { name: /CONFIRMAR TURNO/ }));

    const answered = useConquestStore.getState().game!;
    expect(answered.presidency!.cardId).toBeNull();
    expect(answered.presidency!.game.history).toHaveLength(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Terminar turno' })).toBeEnabled();
  });

  it('counts the votes, trades a concession and calls the vote', () => {
    const game = presidentWithBill();
    expect(presidentialCard(game)?.isLaw).toBe(true);
    mount(game);
    const dialog = within(screen.getByRole('dialog'));
    const count = () => dialog.getAllByText(/a favor/)[0]!.textContent;
    const before = count();
    fireEvent.click(dialog.getByRole('radio', { name: /Ofrecer partida presupuestaria.*déficit/ }));
    expect(count()).not.toBe(before);
    fireEvent.click(dialog.getByRole('button', { name: 'Llamar a votar' }));
    expect(dialog.getByRole('status')).toHaveTextContent(/El Congreso (aprobó|rechazó) la ley/);
    expect(dialog.getByRole('button', { name: 'Seguir gobernando' })).toHaveFocus();
    fireEvent.click(dialog.getByRole('button', { name: 'Seguir gobernando' }));
    const decided = useConquestStore.getState().game!;
    expect(decided.presidency!.cardId).toBeNull();
    expect(decided.log.at(-1)).toMatchObject({ kind: 'law' });
    expect(screen.getByText(/^Turno 1: el Congreso (aprobó|rechazó) «/)).toBeInTheDocument();
  });

  it('withdraws a bill without a vote', () => {
    mount(presidentWithBill());
    fireEvent.click(screen.getByRole('button', { name: 'Retirar el proyecto' }));
    fireEvent.click(screen.getByRole('button', { name: 'Seguir gobernando' }));
    expect(useConquestStore.getState().game!.log.at(-1)).toMatchObject({ status: 'withdrawn' });
  });

  it('logs the ouster when the national government collapses', () => {
    const base = president(3);
    const presidency = base.presidency!;
    const collapsing = {
      ...base,
      presidency: {
        ...presidency,
        game: { ...presidency.game, economic: { ...presidency.game.economic, inflation: 5000 } },
      },
    };
    mount({ ...endConquestTurn(collapsing), pendingEvent: null });
    expect(screen.getByText(/te sacaron de la presidencia/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Gobierno nacional' })).not.toBeInTheDocument();
  });
});
