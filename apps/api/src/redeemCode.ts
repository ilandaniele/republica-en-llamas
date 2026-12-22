import { sha256Hex } from './http.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const GROUP = 4;

/** A family of human-typable codes: a prefix and groups of unambiguous letters and digits, stored hashed. */
function codeFormat(prefix: string, length: number) {
  const validBody = new RegExp(`^[${ALPHABET}]{${length}}$`);
  const fromBytes = (bytes: Uint8Array): string => {
    const body = Array.from(bytes.subarray(0, length), (byte) => ALPHABET[byte % ALPHABET.length]).join('');
    const groups = body.match(new RegExp(`.{${GROUP}}`, 'g')) ?? [];
    return [prefix, ...groups].join('-');
  };
  return {
    fromBytes,
    generate: () => fromBytes(crypto.getRandomValues(new Uint8Array(length))),
    normalize(input: string): string | null {
      const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const body = compact.startsWith(prefix) ? compact.slice(prefix.length) : compact;
      return validBody.test(body) ? body : null;
    },
    hash: (normalized: string): Promise<string> => sha256Hex(`${prefix}:${normalized}`),
  };
}

const REDEEM = codeFormat('RLL', 12);

/** Account recovery codes: 20 characters (100 bits), so guessing one is hopeless even without a slow hash. */
export const RECOVERY_CODE = codeFormat('REC', 20);

export const generateCode = REDEEM.generate;
export const codeFromBytes = REDEEM.fromBytes;
export const normalizeCode = REDEEM.normalize;
export const hashCode = REDEEM.hash;
