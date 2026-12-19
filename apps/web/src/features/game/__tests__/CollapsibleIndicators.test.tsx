import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { initGame } from '@republica/game-engine';
import { IndicatorsSummaryBar } from '../variables/IndicatorsSummaryBar.js';
import { CollapsibleSection } from '../variables/CollapsibleSection.js';
import { usePersistentToggle } from '../../../hooks/usePersistentToggle.js';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

function PanelHarness() {
  const [open, toggle] = usePersistentToggle('indicators.panelOpen', false);
  return (
    <>
      <IndicatorsSummaryBar state={initGame('normal', 1)} open={open} controlsId="panel" onToggle={toggle} />
      <aside id="panel" className={open ? undefined : 'max-lg:hidden'} />
    </>
  );
}

const summaryButton = () => screen.getByRole('button', { name: /Termómetro nacional/ });

describe('IndicatorsSummaryBar', () => {
  it('summarises the key indicators with accessible names', () => {
    const state = initGame('normal', 1);
    render(<IndicatorsSummaryBar state={state} open={false} controlsId="panel" onToggle={vi.fn()} />);
    expect(summaryButton()).toHaveTextContent(
      `Aprobación popular: ${Math.round(state.political.popularity)}`,
    );
    for (const label of ['Estabilidad social', 'Inflación', 'Reservas internacionales', 'Déficit público']) {
      expect(summaryButton()).toHaveTextContent(label);
    }
  });

  it('starts collapsed, toggles aria-expanded and the panel visibility', () => {
    const { container } = render(<PanelHarness />);
    const button = summaryButton();
    const panel = container.querySelector('#panel');
    expect(button).toHaveAttribute('aria-controls', 'panel');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveClass('max-lg:hidden');

    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveClass('max-lg:hidden');
  });

  it('remembers the open state across mounts', () => {
    render(<PanelHarness />);
    fireEvent.click(summaryButton());
    expect(window.localStorage.getItem('indicators.panelOpen')).toBe('1');
    cleanup();

    render(<PanelHarness />);
    expect(summaryButton()).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('CollapsibleSection', () => {
  const renderSection = () =>
    render(
      <CollapsibleSection storageKey="economic" title="Economía">
        <p>contenido</p>
      </CollapsibleSection>,
    );

  it('is open by default and collapses its content', () => {
    renderSection();
    const button = screen.getByRole('button', { name: 'Economía' });
    const content = document.getElementById(button.getAttribute('aria-controls') ?? '');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(content).not.toHaveClass('max-lg:hidden');

    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(content).toHaveClass('max-lg:hidden');
  });

  it('persists the collapsed state per section', () => {
    renderSection();
    fireEvent.click(screen.getByRole('button', { name: 'Economía' }));
    expect(window.localStorage.getItem('indicators.section.economic')).toBe('0');
    cleanup();

    renderSection();
    expect(screen.getByRole('button', { name: 'Economía' })).toHaveAttribute('aria-expanded', 'false');
  });
});
