import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { HudFigures } from '../HudFigures.js';

const mount = () =>
  render(
    <>
      <HudFigures
        kind="country"
        figures={[
          { item: 'inflation', icon: 'trendUp', value: '142%' },
          { item: 'dollar', icon: 'coins', value: 'Disparado' },
        ]}
      />
      <button type="button">Mapa</button>
    </>,
  );
const figure = (name: RegExp) => screen.getByRole('button', { name });
const mouse = (type: string, target: Element) =>
  act(() => {
    fireEvent(target, Object.assign(new MouseEvent(type, { bubbles: true }), { pointerType: 'mouse' }));
    vi.advanceTimersByTime(300);
  });

describe('HudFigures', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('opens what a figure means while the mouse rests on it', () => {
    mount();
    mouse('pointerover', figure(/Inflación/));
    expect(screen.getByRole('status')).toHaveTextContent('Inflación');
    mouse('pointerout', figure(/Inflación/));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('stays open once pressed, until something else is', () => {
    mount();
    fireEvent.click(figure(/Dólar/));
    mouse('pointerout', figure(/Dólar/));
    expect(screen.getByRole('status')).toHaveTextContent('Dólar');
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Mapa' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('closes with Escape and with a second press', () => {
    mount();
    fireEvent.click(figure(/Dólar/));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    fireEvent.click(figure(/Dólar/));
    fireEvent.click(figure(/Dólar/));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
