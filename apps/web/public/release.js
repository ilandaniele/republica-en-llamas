/**
 * For a while after a release some servers still answer with the previous one and lack the new files.
 * It loads before the game, so it can retry even when the game itself is what is missing.
 */
(function () {
  const STORED = 'republica-release-retries';
  const FORGET_MS = 120_000;
  const LIMIT = 10;
  const WAIT_MS = 1500;
  let isWaiting = false;

  function takeRetry() {
    const now = Date.now();
    const recent = JSON.parse(sessionStorage.getItem(STORED) ?? '[]').filter((at) => now - at < FORGET_MS);
    if (recent.length >= LIMIT) return false;
    sessionStorage.setItem(STORED, JSON.stringify([...recent, now]));
    return true;
  }

  /** Loads the page again in a moment; false when it was already tried too many times. */
  window.retryRelease = function () {
    if (isWaiting) return true;
    try {
      isWaiting = takeRetry();
    } catch {
      return false;
    }
    if (isWaiting) setTimeout(() => window.location.reload(), WAIT_MS);
    return isWaiting;
  };

  window.addEventListener(
    'error',
    ({ target }) => {
      if (target instanceof HTMLScriptElement && target.type === 'module') window.retryRelease();
    },
    true,
  );
})();
