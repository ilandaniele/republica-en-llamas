import { describe, expect, it, vi } from 'vitest';
import { finish, finishInSlices } from '../../../components/country-map/map3d/steps.js';
import type { Steps } from '../../../components/country-map/map3d/steps.js';

function* count(to: number, onStep: () => void = () => undefined): Steps<number> {
  for (let step = 0; step < to; step++) {
    onStep();
    yield;
  }
  return to;
}

describe('long work in steps', () => {
  it('gives the same result in one go and in slices', async () => {
    expect(finish(count(5))).toBe(5);
    await expect(finishInSlices(count(5))).resolves.toBe(5);
  });

  it('lets the page work between slices', async () => {
    let now = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
    let pageTurns = 0;
    let isDone = false;
    const page = () => {
      pageTurns++;
      if (!isDone) setTimeout(page);
    };
    setTimeout(page);
    await finishInSlices(count(10, () => (now += 20)));
    isDone = true;
    clock.mockRestore();
    expect(pageTurns).toBeGreaterThan(5);
  });

  it('passes on what goes wrong', async () => {
    const broken = count(1, () => {
      throw new Error('no land');
    });
    await expect(finishInSlices(broken)).rejects.toThrow('no land');
  });
});
