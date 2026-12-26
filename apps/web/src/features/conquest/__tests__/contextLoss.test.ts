import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RESTORE_WAIT, watchContext } from '../../../components/country-map/map3d/contextLoss.js';

describe('a canvas that loses its graphics', () => {
  const canvas = document.createElement('canvas');
  const onRestored = vi.fn();
  const onGone = vi.fn();
  const hide = (hidden: boolean) => vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden);
  const lose = () => canvas.dispatchEvent(new Event('webglcontextlost'));
  let stop: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
    hide(false);
    stop = watchContext(canvas, { onRestored, onGone });
  });
  afterEach(() => {
    stop();
    vi.useRealTimers();
    vi.restoreAllMocks();
    onRestored.mockClear();
    onGone.mockClear();
  });

  it('is given up when nothing brings them back', () => {
    lose();
    vi.advanceTimersByTime(RESTORE_WAIT);
    expect(onGone).toHaveBeenCalledOnce();
  });

  it('keeps going when the browser restores them', () => {
    lose();
    canvas.dispatchEvent(new Event('webglcontextrestored'));
    vi.advanceTimersByTime(RESTORE_WAIT * 2);
    expect(onRestored).toHaveBeenCalledOnce();
    expect(onGone).not.toHaveBeenCalled();
  });

  it('waits while the player is in another app', () => {
    hide(true);
    lose();
    vi.advanceTimersByTime(RESTORE_WAIT * 3);
    expect(onGone).not.toHaveBeenCalled();
    hide(false);
    vi.advanceTimersByTime(RESTORE_WAIT);
    expect(onGone).toHaveBeenCalledOnce();
  });

  it('says nothing after the map closes', () => {
    stop();
    lose();
    vi.advanceTimersByTime(RESTORE_WAIT);
    expect(onGone).not.toHaveBeenCalled();
  });
});
