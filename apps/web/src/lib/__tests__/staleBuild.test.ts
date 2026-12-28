import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isRetryingRelease, watchMissingFiles } from '../staleBuild.js';

function failToLoad() {
  const payload = new Error('Failed to fetch dynamically imported module');
  window.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload }));
  return payload;
}

beforeEach(() => watchMissingFiles());
afterEach(() => {
  delete window.retryRelease;
});

describe('a file the server does not have yet', () => {
  it('loads the page again while there are retries left', () => {
    window.retryRelease = vi.fn().mockReturnValueOnce(true).mockReturnValueOnce(false);
    const error = failToLoad();
    failToLoad();
    expect(isRetryingRelease(error)).toBe(true);
    expect(isRetryingRelease(error)).toBe(false);
  });

  it('leaves any other error to the recovery screen', () => {
    window.retryRelease = vi.fn(() => true);
    failToLoad();
    expect(isRetryingRelease(new Error('a bug'))).toBe(false);
    expect(window.retryRelease).not.toHaveBeenCalled();
  });
});
