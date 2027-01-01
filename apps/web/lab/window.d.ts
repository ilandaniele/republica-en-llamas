import type { fillCountry, followMarch, marchEveryone } from './game.js';
import type { glCount, resetCount } from './glWatch.js';

declare global {
  interface Window {
    /** What the judge presses and reads. */
    lab: {
      fill: typeof fillCountry;
      march: typeof marchEveryone;
      followMarch: typeof followMarch;
      open: (isOpen: boolean) => void;
      count: typeof glCount;
      resetCount: typeof resetCount;
    };
  }
}
