import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PRICE_BY_ENTITLEMENT } from '../src/policy.js';
import { generateCode, hashCode, normalizeCode } from '../src/redeemCode.js';

const USAGE = 'Usage: npm run codes --workspace=apps/api -- <entitlement> <count> <batch>';
const OUT_DIR = resolve(import.meta.dirname, '../../../codes');

const [entitlement = '', countArg = '', batch = ''] = process.argv.slice(2);
const count = Number(countArg);
if (!Object.hasOwn(PRICE_BY_ENTITLEMENT, entitlement))
  throw new Error(`${USAGE}\nEntitlements: ${Object.keys(PRICE_BY_ENTITLEMENT).join(', ')}`);
if (!Number.isInteger(count) || count < 1 || count > 5000) throw new Error(`${USAGE}\nCount: 1-5000`);
if (!/^[a-z0-9-]{3,40}$/.test(batch))
  throw new Error(`${USAGE}\nBatch: lowercase letters, digits and dashes`);

const codes = new Set<string>();
while (codes.size < count) codes.add(generateCode());

const rows = await Promise.all(
  [...codes].map(
    async (code) => `('${await hashCode(normalizeCode(code) ?? '')}', '${entitlement}', '${batch}')`,
  ),
);
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(resolve(OUT_DIR, `${batch}.csv`), `code\n${[...codes].join('\n')}\n`);
writeFileSync(
  resolve(OUT_DIR, `${batch}.sql`),
  `insert into redeem_codes (code_hash, entitlement, batch) values\n${rows.join(',\n')};\n`,
);
process.stdout.write(`Wrote ${count} ${entitlement} codes to codes/${batch}.csv and codes/${batch}.sql
`);
