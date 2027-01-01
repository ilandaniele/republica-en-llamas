import { useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useSteering } from '../useSteering.js';

const pan = vi.fn();

function Harness({ isCovered = false }: { isCovered?: boolean }) {
  const map = useRef<HTMLDivElement>(null);
  useSteering(map, pan);
  return (
    <>
      <div ref={map} data-testid="map" tabIndex={-1} />
      <input aria-label="Nombre" />
      {isCovered && <div role="dialog" />}
    </>
  );
}

const fillWindow = () =>
  vi
    .spyOn(screen.getByTestId('map'), 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(0, 0, window.innerWidth, window.innerHeight));
const lastPan = () => pan.mock.lastCall!;
const pointAt = (clientX: number, clientY: number, buttons = 0) =>
  fireEvent(
    screen.getByTestId('map'),
    Object.assign(new MouseEvent('pointermove', { bubbles: true, clientX, clientY, buttons }), {
      pointerType: 'mouse',
    }),
  );
const expectStill = () => {
  vi.advanceTimersByTime(2000);
  pan.mockClear();
  vi.advanceTimersByTime(500);
  expect(pan).not.toHaveBeenCalled();
};

describe('useSteering', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    pan.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it('moves with WASD and the arrows while they are held, and then stops', () => {
    render(<Harness />);
    fillWindow();
    fireEvent.keyDown(window, { code: 'KeyD' });
    vi.advanceTimersByTime(200);
    expect(lastPan()[0]).toBeGreaterThan(0);
    fireEvent.keyUp(window, { code: 'KeyD' });
    fireEvent.keyDown(window, { code: 'ArrowUp' });
    vi.advanceTimersByTime(400);
    expect(lastPan()[1]).toBeLessThan(0);
    fireEvent.keyUp(window, { code: 'ArrowUp' });
    expectStill();
  });

  it('leaves the keys to the rest of the screen when it is one part of it, until it is pointed at', () => {
    render(<Harness />);
    const answers = vi.fn((event: KeyboardEvent) => event.defaultPrevented);
    window.addEventListener('keydown', answers);
    fireEvent.keyDown(window, { code: 'KeyA' });
    vi.advanceTimersByTime(300);
    expect(pan).not.toHaveBeenCalled();
    expect(answers).toHaveLastReturnedWith(false);
    window.removeEventListener('keydown', answers);
    screen.getByTestId('map').focus();
    fireEvent.keyDown(window, { code: 'KeyA' });
    vi.advanceTimersByTime(300);
    expect(lastPan()[0]).toBeLessThan(0);
    fireEvent.keyUp(window, { code: 'KeyA' });
    expectStill();
  });

  it('leaves the keys to a field and to an open window', () => {
    const { rerender } = render(<Harness />);
    fillWindow();
    fireEvent.keyDown(screen.getByLabelText('Nombre'), { code: 'KeyW' });
    rerender(<Harness isCovered />);
    fireEvent.keyDown(window, { code: 'KeyW' });
    vi.advanceTimersByTime(300);
    expect(pan).not.toHaveBeenCalled();
  });

  it('moves with the mouse resting on the edge of the window, not while it drags', () => {
    render(<Harness />);
    pointAt(1, 300, 1);
    vi.advanceTimersByTime(400);
    expect(pan).not.toHaveBeenCalled();
    pointAt(1, 300);
    vi.advanceTimersByTime(500);
    expect(lastPan()[0]).toBeLessThan(0);
    pointAt(400, 300);
    expectStill();
  });
});
