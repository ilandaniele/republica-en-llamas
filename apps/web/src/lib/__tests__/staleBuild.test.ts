import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { reloadIfFileIsMissing, watchMissingFiles } from '../staleBuild.js';

const reload = vi.fn();

function failToLoad(payload: Error) {
  window.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload }));
}

beforeEach(() => {
  reload.mockReset();
  sessionStorage.clear();
  vi.useFakeTimers();
  vi.stubGlobal('location', { ...window.location, reload });
  watchMissingFiles();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('a file that a new release removed', () => {
  it('reloads once, and again only after a minute', () => {
    const error = new Error('Failed to fetch dynamically imported module');
    failToLoad(error);
    expect(reloadIfFileIsMissing(error)).toBe(true);
    expect(reloadIfFileIsMissing(error)).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60_000);
    expect(reloadIfFileIsMissing(error)).toBe(true);
  });

  it('leaves any other error to the recovery screen', () => {
    failToLoad(new Error('missing'));
    expect(reloadIfFileIsMissing(new Error('a bug'))).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
