export const ROOM_LIMITS = {
  players: { min: 2, max: 6 },
  bots: { min: 0, max: 5, default: 0 },
  turnSeconds: { min: 30, max: 600, default: 120 },
  nameLength: 20,
  removedKept: 100,
  bodyBytes: 2048,
  messageBytes: 2048,
  socketsPerUser: 2,
  socketsPerRoom: 16,
  messagesPerWindow: 20,
  messageWindowMs: 10_000,
  lobbyTtlMs: 2 * 3_600_000,
  finishedTtlMs: 3_600_000,
  rankingRetryMs: 60_000,
} as const;

export const ROOM_CODE_LENGTH = 10;
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_CODE_PATTERN = new RegExp(`^[${ROOM_CODE_ALPHABET}]{${ROOM_CODE_LENGTH}}$`);

/** 50 random bits from a 32-letter alphabet without look-alikes; 256 % 32 === 0 keeps it unbiased. */
export function newRoomCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(ROOM_CODE_LENGTH));
  return Array.from(bytes, (byte) => ROOM_CODE_ALPHABET[byte % ROOM_CODE_ALPHABET.length]).join('');
}

export function isRoomCode(value: unknown): value is string {
  return typeof value === 'string' && ROOM_CODE_PATTERN.test(value);
}

export function randomSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0]! >>> 1;
}
