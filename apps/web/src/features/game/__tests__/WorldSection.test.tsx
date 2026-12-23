import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { applyWorldEffect, initGame } from '@republica/game-engine';
import { WorldSection } from '../variables/world/WorldSection.js';

afterEach(cleanup);

describe('WorldSection', () => {
  it('renders nothing for saves without a world', () => {
    const { container } = render(<WorldSection world={undefined} />);
    expect(container.firstChild).toBeNull();
  });

  it('shows population counters and hides pandemic and war when calm', () => {
    render(<WorldSection world={initGame('normal', 1).world} />);
    expect(screen.getByText(/Contagiados/)).toBeTruthy();
    expect(screen.queryByText(/Pandemia/)).toBeNull();
    expect(screen.queryByRole('progressbar', { name: 'Avance en el frente' })).toBeNull();
  });

  it('shows pandemic policy and province cases during the pandemic scenario', () => {
    render(<WorldSection world={initGame('normal', 1, 'es', 'pandemia_2020').world} />);
    expect(screen.getByText('Cuarentena estricta')).toBeTruthy();
    expect(screen.getByText('Tucumán')).toBeTruthy();
  });

  it('shows the war front and trade deals', () => {
    const state = applyWorldEffect(initGame('normal', 1, 'es', 'malvinas_1982'), { tradeDeal: 'china' });
    render(<WorldSection world={state.world} />);
    expect(screen.getByText(/Frente Malvinas/)).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Avance en el frente' })).toBeTruthy();
    expect(screen.getByText('Eje oriental')).toBeTruthy();
  });

  it('shows neighbors and relation-gated cards with their requirement', () => {
    const allied = applyWorldEffect(initGame('normal', 1), { relationDeltas: { chile: 30 } });
    render(<WorldSection world={allied.world} />);
    expect(screen.getByText('Bolivia')).toBeTruthy();
    const list = screen.getByRole('list', { name: /Cartas diplomáticas/ });
    expect(list.textContent).toContain('Aliado de Chile');
    expect(list.textContent).toContain('Disponible');
    expect(list.textContent).toContain('Bloqueada');
  });

  it('shows war cards unlocked during a war', () => {
    render(<WorldSection world={initGame('normal', 1, 'es', 'malvinas_1982').world} />);
    const list = screen.getByRole('list', { name: /Cartas de guerra/ });
    expect(list.textContent).toContain('En guerra');
    expect(list.textContent).toContain('Sin guerra');
    expect(list.textContent).toContain('Disponible');
  });

  it('collapses card lists until the summary is clicked', () => {
    render(<WorldSection world={initGame('normal', 1).world} />);
    const summary = screen.getByText(/Cartas de guerra/, { selector: 'summary span' });
    const details = summary.closest('details')!;
    expect(details.open).toBe(false);
    expect(details.textContent).toContain('2/13');
    fireEvent.click(details.querySelector('summary')!);
    expect(details.open).toBe(true);
  });
});
