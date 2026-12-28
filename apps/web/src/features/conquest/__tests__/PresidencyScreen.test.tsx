import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createConquestGame,
  drawNextCard,
  endConquestTurn,
  lawSession,
  presidentialCard,
  syncPresidency,
} from '@republica/game-engine';
import type { ConquestState, EventCard, GameState } from '@republica/game-engine';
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
function presidentWithBill(congress: Partial<GameState['congress']> = {}, seed = 1): ConquestState {
  const base = president(seed);
  const national = base.presidency!.game;
  const game = {
    ...national,
    turn: CONGRESS_SESSION_TURN,
    congress: { ...national.congress, ...congress },
  };
  return { ...base, presidency: { ...base.presidency!, game, cardId: drawNextCard(game).id } };
}

const MINORITY = { governmentSeats: 120, oppositionSeats: 380, independentSeats: 72 };

const openSession = (game: ConquestState): [GameState, EventCard] => [
  game.presidency!.game,
  presidentialCard(game)!,
];

/** A bill a few votes short, which buying its undecided legislators turns into law. */
function presidentWithNarrowBill(): ConquestState {
  for (let governmentSeats = 260; governmentSeats <= 340; governmentSeats += 5) {
    for (let seed = 1; seed <= 20; seed += 1) {
      const seats = { governmentSeats, oppositionSeats: 500 - governmentSeats, independentSeats: 72 };
      const game = presidentWithBill(seats, seed);
      const { approved, swingCandidates: bought } = lawSession(...openSession(game), { congress: 'vote' })!;
      if (!approved && lawSession(...openSession(game), { congress: 'vote', bought })?.approved) return game;
    }
  }
  throw new Error('No narrow bill found');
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
    fireEvent.click(within(dialog).getByRole('button', { name: /Tomar esta decisión/ }));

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

  it('says what a decree changes before signing it', () => {
    mount(presidentWithBill());
    const open = screen.getByRole('button', { name: 'Firmar un DNU' });
    fireEvent.click(open);
    expect(open).toHaveAttribute('aria-expanded', 'true');
    const step = within(screen.getByRole('group', { name: '¿Lo sacás por decreto?' }));
    expect(step.getByText(/DNU firmados/)).toBeInTheDocument();
    expect(step.getByText(/Tu contador de DNU está en 0/)).toBeInTheDocument();
    expect(step.getByRole('button', { name: 'Volver al Congreso' })).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(open).toHaveFocus();
    expect(useConquestStore.getState().game!.presidency!.cardId).not.toBeNull();

    fireEvent.click(open);
    fireEvent.click(screen.getByRole('button', { name: 'Firmar el decreto' }));
    expect(within(screen.getByRole('dialog')).getByRole('status')).toHaveTextContent('Firmaste el decreto');
    fireEvent.click(screen.getByRole('button', { name: 'Seguir gobernando' }));
    expect(useConquestStore.getState().game!.log.at(-1)).toMatchObject({ kind: 'law', status: 'decree' });
    expect(screen.getByText(/^Turno 1: firmaste «.*» por decreto\.$/)).toBeInTheDocument();
  });

  it('explains why a bill cannot be signed as a decree', () => {
    const consultaBonus = { lawId: 'law_008', votes: 15 };
    mount(presidentWithBill({ consultaBonus }));
    expect(screen.getByText(/Tras la consulta popular, el proyecto vuelve con 15/)).toBeInTheDocument();
    const decree = screen.getByRole('button', { name: 'Firmar un DNU' });
    expect(decree).toBeDisabled();
    expect(decree).toHaveAccessibleDescription(/prohíbe los DNU/);
  });

  it('sells undecided legislators when the vote is close', () => {
    const game = presidentWithNarrowBill();
    mount(game);
    const { swingCandidates } = lawSession(...openSession(game), { congress: 'vote' })!;
    const legislators = screen.getAllByRole('checkbox', { name: /en Diputados/ });
    expect(legislators).toHaveLength(swingCandidates.length);
    expect(screen.queryByText('Con estos votos, sale.')).not.toBeInTheDocument();
    legislators.forEach((legislator) => fireEvent.click(legislator));
    expect(screen.getByText('Con estos votos, sale.')).toBeInTheDocument();
    fireEvent.click(legislators[0]!);
    expect(legislators[0]).not.toBeChecked();
    fireEvent.click(legislators[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'Llamar a votar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Seguir gobernando' }));
    expect(useConquestStore.getState().game!.log.at(-1)).toMatchObject({ kind: 'law', status: 'passed' });
  });

  it('offers a popular consultation, with its odds and price, only after losing the vote', () => {
    mount(presidentWithBill(MINORITY));
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Convocar a consulta popular' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Llamar a votar' }));
    const offer = within(screen.getByRole('region', { name: 'Todavía podés preguntarle a la gente' }));
    expect(offer.getByText(/Chance de ganar: \d+%/)).toBeInTheDocument();
    expect(offer.getByText('Convocarla cuesta:')).toBeInTheDocument();
    expect(offer.getByText('Si la perdés, además:')).toBeInTheDocument();
    fireEvent.click(offer.getByRole('button', { name: 'Convocar a consulta popular' }));
    expect(within(screen.getByRole('dialog')).getByRole('status')).toHaveTextContent(/La consulta/);
    expect(screen.queryByRole('button', { name: 'Convocar a consulta popular' })).not.toBeInTheDocument();
    const next = screen.getByRole('button', { name: 'Seguir gobernando' });
    expect(next).toHaveFocus();
    fireEvent.click(next);
    const entry = useConquestStore.getState().game!.log.at(-1);
    expect(entry).toMatchObject({ kind: 'law', consulta: expect.any(Boolean) });
    expect(screen.getByText(/^Turno 1: perdiste «.*consulta popular\.$/)).toBeInTheDocument();
  });

  it('keeps a vote already cast when the page reloads', () => {
    const game = presidentWithBill(MINORITY);
    mount(game);
    fireEvent.click(screen.getByRole('button', { name: 'Llamar a votar' }));
    cleanup();
    mount(game);
    expect(screen.queryByRole('button', { name: 'Llamar a votar' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir gobernando' }));
    cleanup();
    mount(game);
    expect(screen.getByRole('button', { name: 'Llamar a votar' })).toBeInTheDocument();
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
