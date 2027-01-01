import type { Check, Row } from './scenario.js';

export const print = (line: string) => process.stdout.write(`${line}\n`);

/** Prints a table and its checks, and tells how many failed. */
export function report(title: string, rows: readonly Row[], checks: readonly Check[]): number {
  print(`\n${title}`);
  console.table(rows);
  for (const { rule, ok, detail } of checks)
    print(`  ${ok ? 'ok  ' : 'FAIL'} ${rule}${detail ? ` (${detail})` : ''}`);
  return checks.filter(({ ok }) => !ok).length;
}
