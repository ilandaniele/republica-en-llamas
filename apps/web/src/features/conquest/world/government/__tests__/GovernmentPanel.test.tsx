import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CHAMBER_SEATS } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { useConquestStore } from '../../../conquestStore.js';
import { civilianGame, presidentGame, withWorldPart } from '../../science/__tests__/worldGame.js';
import { GovernmentPanel } from '../GovernmentPanel.js';
import { seatPoints } from '../seatPlan.js';

function LivePanel() {
  return <GovernmentPanel game={useConquestStore((s) => s.game)!} />;
}

function mount(game: ConquestState) {
  act(() => useConquestStore.setState({ game }));
  return render(<LivePanel />);
}

const world = () => useConquestStore.getState().game!.world!;
const openTab = (name: string) => fireEvent.click(screen.getByRole('tab', { name }));
const seats = (container: HTMLElement, vote: string) =>
  container.querySelectorAll(`.gov-seat[data-vote='${vote}']`);

describe('Seats of the chamber', () => {
  it.each(Object.values(CHAMBER_SEATS))('places %i seats from left to right', (total) => {
    const points = seatPoints(total);
    expect(points).toHaveLength(total);
    expect(new Set(points.map(({ x, y }) => `${x}/${y}`)).size).toBe(total);
    expect(points[0]!.x).toBeLessThan(points.at(-1)!.x);
  });
});

describe('The country at a glance', () => {
  it('opens first and explains what every figure means', () => {
    mount(presidentGame());
    expect(screen.getByRole('tab', { name: 'El país' })).toHaveAttribute('aria-selected', 'true');
    for (const name of ['Economía', 'En la calle', 'Política'])
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    expect(screen.queryByText(/rinde/)).not.toBeInTheDocument();
  });

  it('is all that somebody without a post gets to see', () => {
    mount(civilianGame());
    expect(screen.getByRole('heading', { name: 'Economía' })).toBeInTheDocument();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
  });
});

describe('Congress', () => {
  function mountCongress(game: ConquestState) {
    const view = mount(game);
    openTab('Congreso');
    return view;
  }

  it('shows who sits in the chamber until there is a vote', () => {
    const { container } = mountCongress(presidentGame());
    expect(screen.getByRole('heading', { name: 'Así se reparten las bancas' })).toBeInTheDocument();
    expect(seats(container, 'yes')).toHaveLength(CHAMBER_SEATS.diputados);
    expect(screen.getByText('Mayoría: 129')).toBeInTheDocument();
  });

  it('sends a bill and shows how every seat voted', () => {
    const { container } = mountCongress(presidentGame());
    const bill = screen.getByRole('button', { name: 'Rebaja de impuestos' });
    fireEvent.click(bill);
    expect(bill).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Mandar al Congreso' }));
    const { yes, no, passed } = world().vote!;
    const result = screen.getByRole('heading', {
      name: `${passed ? 'Aprobado' : 'Rechazado'}: Rebaja de impuestos`,
    });
    expect(result).toHaveFocus();
    expect(seats(container, 'yes')).toHaveLength(yes);
    expect(seats(container, 'no')).toHaveLength(no);
    expect(screen.getByRole('img', { name: new RegExp(`${yes} votos a favor, ${no}`) })).toHaveAttribute(
      'data-reveal',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Mandar al Congreso' })).toBeDisabled();
  });

  it('pays for the lobbying', () => {
    const game = presidentGame();
    mountCongress({ ...game, player: { ...game.player, funds: 40 } });
    fireEvent.click(screen.getByRole('button', { name: /Negociar votos y mandar/ }));
    expect(world().vote).not.toBeNull();
    expect(useConquestStore.getState().game!.player.funds).toBeLessThan(40);
  });

  it('tells everyone else how they take part', () => {
    const governor = civilianGame();
    mountCongress({ ...governor, player: { ...governor.player, office: 'gobernador' } });
    expect(screen.getByText(/Las leyes las manda el presidente/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mandar al Congreso' })).not.toBeInTheDocument();
    act(() => useConquestStore.setState({ game: withWorldPart(civilianGame(), { chamber: 'senado' }) }));
    expect(screen.getByText(/Sos legislador/)).toBeInTheDocument();
    expect(screen.getByText(/72 bancas/)).toBeInTheDocument();
  });
});

describe('Emergency orders', () => {
  it('signs one and says until when it is in force', () => {
    mount(presidentGame());
    openTab('Órdenes de emergencia');
    fireEvent.click(screen.getByRole('button', { name: 'Firmar Cerrar fronteras' }));
    expect(screen.getByText(`Rige hasta el turno ${world().decrees.close_borders}`)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Firmar Cerrar fronteras' })).not.toBeInTheDocument();
  });

  it('cannot be signed by anyone else', () => {
    mount(withWorldPart(civilianGame(), { chamber: 'diputados' }));
    expect(screen.getByRole('tab', { name: 'Congreso' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Órdenes de emergencia' })).not.toBeInTheDocument();
  });
});

describe('Religion', () => {
  it('takes a proposal to Congress and shows the vote', () => {
    mount(presidentGame());
    openTab('Religión');
    expect(screen.getByRole('radio', { name: /Estado laico/ })).toBeChecked();
    expect(screen.queryByRole('button', { name: 'Mandar al Congreso' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'comunidad evangélica' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mandar al Congreso' }));
    expect(world().vote).toMatchObject({ bill: 'official_faith', faith: 'evangelical' });
    expect(screen.getByRole('tab', { name: 'Congreso' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: /(Aprobado|Rechazado): Religión oficial/ })).toHaveFocus();
  });
});

describe('Tabs', () => {
  it('follow the arrow keys, Home and End', () => {
    mount(presidentGame());
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    openTab('Congreso');
    screen.getByRole('tab', { name: 'Congreso' }).focus();
    press('ArrowRight');
    expect(screen.getByRole('tab', { name: 'Órdenes de emergencia' })).toHaveFocus();
    expect(within(screen.getByRole('tabpanel')).getAllByRole('listitem')).toHaveLength(6);
    press('End');
    expect(screen.getByRole('tabpanel', { name: 'Nuclear' })).toBeInTheDocument();
    press('ArrowRight');
    expect(screen.getByRole('tab', { name: 'El país' })).toHaveAttribute('aria-selected', 'true');
    press('ArrowLeft');
    press('Home');
    expect(screen.getByRole('tab', { name: 'El país' })).toHaveFocus();
  });
});
