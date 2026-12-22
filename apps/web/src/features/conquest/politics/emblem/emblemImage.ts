import { MAX_EMBLEM_BYTES } from '@republica/game-engine';

export const MAX_SOURCE_BYTES = 8 * 1024 * 1024;
export const EMBLEM_SIZE = 128;
export const ACCEPTED_TYPES = 'image/png,image/jpeg,image/webp';

const BACKDROP = '#0b1626';
/** Tried in order until one fits the cap; browsers without a WebP encoder fall through to JPEG. */
const ENCODINGS = [
  ['image/webp', 0.85],
  ['image/webp', 0.6],
  ['image/jpeg', 0.85],
  ['image/jpeg', 0.5],
] as const;

export type EmblemImageProblem = 'type' | 'size' | 'read';

export class EmblemImageError extends Error {
  constructor(readonly problem: EmblemImageProblem) {
    super(problem);
  }
}

const ascii = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.subarray(from, to));

/** The raster type the first bytes declare, whatever the file name or browser says. */
export function sniffImageType(bytes: Uint8Array): string | null {
  if (bytes[0] === 0x89 && ascii(bytes, 1, 8) === 'PNG\r\n\x1a\n') return 'image/png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** The largest centred square of a picture. */
export function centreCrop(width: number, height: number) {
  const side = Math.min(width, height);
  return { x: (width - side) / 2, y: (height - side) / 2, side };
}

function readAs(blob: Blob, method: 'readAsArrayBuffer' | 'readAsDataURL'): Promise<FileReader['result']> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new EmblemImageError('read'));
    reader[method](blob);
  });
}

function drawSquare(image: ImageBitmap): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = EMBLEM_SIZE;
  canvas.height = EMBLEM_SIZE;
  const context = canvas.getContext('2d');
  if (!context) throw new EmblemImageError('read');
  const { x, y, side } = centreCrop(image.width, image.height);
  context.fillStyle = BACKDROP;
  context.fillRect(0, 0, EMBLEM_SIZE, EMBLEM_SIZE);
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, x, y, side, side, 0, 0, EMBLEM_SIZE, EMBLEM_SIZE);
  return canvas;
}

async function encodeSmall(canvas: HTMLCanvasElement): Promise<Blob> {
  for (const [type, quality] of ENCODINGS) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
    if (blob?.type === type && blob.size <= MAX_EMBLEM_BYTES) return blob;
  }
  throw new EmblemImageError('read');
}

/**
 * Turns a picture from the device into a small square data URL, all in the browser.
 * Only the canvas pixels are kept, so location and camera metadata are dropped.
 */
export async function emblemFromFile(file: File): Promise<string> {
  if (file.size > MAX_SOURCE_BYTES) throw new EmblemImageError('size');
  const head = (await readAs(file.slice(0, 12), 'readAsArrayBuffer')) as ArrayBuffer;
  const type = sniffImageType(new Uint8Array(head));
  if (!type) throw new EmblemImageError('type');
  try {
    const image = await createImageBitmap(file.slice(0, file.size, type));
    const canvas = drawSquare(image);
    image.close();
    return (await readAs(await encodeSmall(canvas), 'readAsDataURL')) as string;
  } catch {
    throw new EmblemImageError('read');
  }
}
