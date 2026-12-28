/** Long work that stops now and then on its way to a result. */
export type Steps<T> = Generator<void, T>;

/** Longest the work keeps the page waiting before it lets it breathe, in milliseconds. */
const SLICE = 12;

/** Does the work in one go. */
export function finish<T>(steps: Steps<T>): T {
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));

/** Does the work in short slices, with room between them for the page to draw and answer. */
export async function finishInSlices<T>(steps: Steps<T>): Promise<T> {
  let since = performance.now();
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
    if (performance.now() - since < SLICE) continue;
    await breathe();
    since = performance.now();
  }
}
