/** A rule in words and whether it held. */
export interface Check {
  rule: string;
  ok: boolean;
  detail?: string;
}

export type Options = Record<string, number>;
export type Row = Record<string, string | number>;

export interface Scenario<O extends Options = Options> {
  question: string;
  /** What can be changed with --set, and its usual value. */
  options: O;
  run: (options: O) => { rows: Row[]; checks: Check[] };
}

/** Keeps the type of each scenario's own options. */
export const scenario = <O extends Options>(definition: Scenario<O>): Scenario => definition as never;

/** A check over many cases: it holds when none failed, and shows the first ones that did. */
export const noneFailed = (rule: string, failures: readonly string[]): Check => ({
  rule,
  ok: failures.length === 0,
  ...(failures.length && { detail: `${failures.length}: ${failures.slice(0, 3).join(' | ')}` }),
});

export const round = (value: number, digits = 1): number => Number(value.toFixed(digits));

export function timed<T>(work: () => T): [result: T, ms: number] {
  const start = performance.now();
  const result = work();
  return [result, performance.now() - start];
}

export function percentile(values: readonly number[], share: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))] ?? 0;
}
