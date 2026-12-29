import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WAR_RUNG, createConquestGame, isAtWarWith, tiesWith } from '@republica/game-engine';
import type { ConquestState, NationTies } from '@republica/game-engine';
import { i18n, initI18n } from '../../../../../lib/i18n.js';
import { useConquestStore } from '../../../conquestStore.js';
import { useWorldStore } from '../../worldStore.js';
import { NationsPanel } from '../NationsPanel.js';

vi.mock('../../../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));

const citizen = () => createConquestGame(1, { playerName: 'Vera', home: '14', world: true });

/** In office, with money and nothing waiting on the desk. */
function president(ties: Record<string, NationTies> = {}): ConquestState {
  const game = createConquestGame(1, {
    playerName: 'Vera',
    home: '02',
    scenarioId: 'libertad_avanza_2023',
    startAs: 'president',
    world: true,
  });
  return {
    ...game,
    pendingEvent: null,
    player: { ...game.player, funds: 500 },
    ...(game.presidency && { presidency: { ...game.presidency, cardId: null } }),
    world: { ...game.world!, cards: [], nations: { ...game.world!.nations, ...ties } },
  };
}

const current = () => useConquestStore.getState().game!;
const text = (key: string) => i18n.t(`conquest.world.${key}`);
const rows = () => within(screen.getByRole('list', { name: 'Países' })).getAllByRole('button');
const tile = (id: string) => screen.queryByText(text(`move.${id}`))?.closest('button');
/** Picks a move in the bar and returns the button that makes it. */
const move = (id: string) => {
  fireEvent.click(tile(id)!);
  return screen.getByText(text(`diplomacy.${id}`)).closest('button')!;
};

function Host() {
  const game = useConquestStore((s) => s.game);
  return game && <NationsPanel game={game} />;
}

function open(game: ConquestState, nation: string | null = null) {
  useConquestStore.setState({ game });
  useWorldStore.setState({ nation });
  render(<Host />);
}

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  await initI18n();
  useWorldStore.getState().reset();
});

afterEach(cleanup);

describe('the world panel', () => {
  it('lists every country without WebGL, the hottest first', () => {
    open(president({ fr: { relation: -40, tension: 4, treaties: [] } }));
    expect(rows().length).toBeGreaterThan(190);
    expect(rows()[0]).toHaveTextContent('Francia');
  });

  it('finds a country without its accents', async () => {
    open(president());
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar un país' }), {
      target: { value: 'japon' },
    });
    await vi.waitFor(() => expect(rows()).toHaveLength(1));
    expect(rows()[0]).toHaveTextContent('Japón');
  });

  it('says when nothing matches and goes back to the whole list', async () => {
    open(president());
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'atlantis' } });
    fireEvent.click(await screen.findByRole('button', { name: 'Ver todos los países' }));
    await vi.waitFor(() => expect(rows().length).toBeGreaterThan(190));
  });

  it('filters the countries with a treaty', () => {
    open(president());
    fireEvent.click(screen.getByRole('button', { name: 'Con tratado' }));
    expect(rows().map((row) => row.dataset.nation)).toEqual(['br', 'uy', 'py']);
  });

  it('opens a country and returns to its row', async () => {
    open(president());
    fireEvent.click(rows().find((row) => row.dataset.nation === 'br')!);
    expect(screen.getByRole('heading', { name: 'Brasil', level: 3 })).toHaveFocus();
    expect(screen.getByRole('meter', { name: 'Relación con la Argentina' })).toHaveAttribute(
      'aria-valuenow',
      '30',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Volver a la lista' }));
    await vi.waitFor(() => expect(document.activeElement).toHaveAttribute('data-nation', 'br'));
  });

  it('visits a country, which warms the relation', () => {
    open(president(), 'jp');
    const { relation } = tiesWith(current(), 'jp');
    fireEvent.click(move('visit'));
    expect(tiesWith(current(), 'jp').relation).toBeGreaterThan(relation);
    expect(screen.getByRole('meter')).toHaveAttribute(
      'aria-valuenow',
      String(tiesWith(current(), 'jp').relation),
    );
  });

  it('hides the moves that make no sense, even with no money', () => {
    const game = president({ fr: { relation: -40, tension: 5, treaties: [] } });
    open({ ...game, player: { ...game.player, funds: 0 } }, 'fr');
    for (const id of ['visit', 'aid', 'strike', 'peace']) expect(tile(id)).toBeUndefined();
    expect(move('escalate')).toBeEnabled();
    expect(move('calm_down')).toBeDisabled();
  });

  it('says what a move does before it is made', () => {
    open(president(), 'jp');
    move('visit');
    expect(tile('visit')).toHaveAttribute('aria-pressed', 'true');
    const { relation } = tiesWith(current(), 'jp');
    const promised = Number(/\+(\d+) relación/.exec(document.body.textContent ?? '')?.[1]);
    fireEvent.click(move('visit'));
    expect(tiesWith(current(), 'jp').relation - relation).toBe(promised);
  });

  it('shows a signed treaty as signed instead of offering it again', () => {
    open(president(), 'br');
    expect(tile('free_trade')).toBeNull();
    expect(screen.getByText('Firmado').closest('li')).toHaveTextContent('Comercio');
  });

  it('asks before the step that starts a war', () => {
    open(president({ fr: { relation: -80, tension: WAR_RUNG - 1, treaties: [] } }), 'fr');
    fireEvent.click(move('escalate'));
    expect(isAtWarWith(current(), 'fr')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'No, frenar acá' }));
    expect(screen.queryByRole('button', { name: 'Ir a la guerra' })).not.toBeInTheDocument();
    fireEvent.click(move('escalate'));
    fireEvent.click(screen.getByRole('button', { name: 'Ir a la guerra' }));
    expect(isAtWarWith(current(), 'fr')).toBe(true);
    expect(screen.getByRole('meter', { name: 'Cómo va la guerra' })).toBeInTheDocument();
  });

  it('gives no orders to whoever is not the president', () => {
    open(citizen(), 'br');
    expect(screen.getByText(/^Solo quien preside el país/)).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toEqual([
      screen.getByRole('button', { name: 'Volver a la lista' }),
    ]);
  });

  it('follows the country chosen from outside', () => {
    open(citizen());
    act(() => useWorldStore.getState().visitNation('cl'));
    expect(screen.getByRole('heading', { name: 'Chile' })).toBeInTheDocument();
  });
});
