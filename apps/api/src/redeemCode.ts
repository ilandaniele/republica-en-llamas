import { sha256Hex } from './http.js';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 12;
const GROUP = 4;
const PREFIX = 'RLL';
const VALID_BODY = new RegExp(`^[${ALPHABET}]{${CODE_LENGTH}}$`);

export function generateCode(): string {
  return codeFromBytes(crypto.getRandomValues(new Uint8Array(CODE_LENGTH)));
}

export function codeFromBytes(bytes: Uint8Array): string {
  const body = Array.from(bytes.subarray(0, CODE_LENGTH), (byte) => ALPHABET[byte % ALPHABET.length]).join(
    '',
  );
  const groups = body.match(new RegExp(`.{${GROUP}}`, 'g')) ?? [];
  return [PREFIX, ...groups].join('-');
}

export function normalizeCode(input: string): string | null {
  const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const body = compact.startsWith(PREFIX) ? compact.slice(PREFIX.length) : compact;
  return VALID_BODY.test(body) ? body : null;
}

export function hashCode(normalized: string): Promise<string> {
  return sha256Hex(`${PREFIX}:${normalized}`);
}
