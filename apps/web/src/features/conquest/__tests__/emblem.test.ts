import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_EMBLEM_BYTES, parseEmblem } from '@republica/game-engine';
import { EMBLEM_STORAGE, loadEmblem, saveEmblem } from '../politics/emblem/emblem.js';
import {
  EMBLEM_SIZE,
  MAX_SOURCE_BYTES,
  centreCrop,
  emblemFromFile,
  sniffImageType,
} from '../politics/emblem/emblemImage.js';

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0];
const JPEG = [0xff, 0xd8, 0xff, 0xe1, 0, 0, 0, 0, 0, 0, 0, 0];
const WEBP = [...'RIFF0000WEBP'].map((char) => char.charCodeAt(0));

const fileOf = (bytes: number[], name = 'foto.png') => new File([new Uint8Array(bytes)], name);

describe('stored emblem', () => {
  beforeEach(() => localStorage.clear());

  it('round-trips what the app writes', () => {
    const picture = { kind: 'picture', src: 'data:image/jpeg;base64,/9j/4AAQ' } as const;
    saveEmblem(picture);
    expect(loadEmblem()).toEqual({ emblem: picture, mayTravel: true });
    saveEmblem(null);
    expect(localStorage.getItem(EMBLEM_STORAGE)).toBeNull();
  });

  it.each([
    ['another scheme', { kind: 'picture', src: 'javascript:alert(1)' }],
    ['a remote image', { kind: 'picture', src: 'https://example.com/a.webp' }],
    ['an SVG', { kind: 'picture', src: 'data:image/svg+xml;base64,PHN2Zz4=' }],
    ['another format inside', { kind: 'picture', src: 'data:image/webp;base64,PHN2Zz4=' }],
    ['trailing content', { kind: 'picture', src: 'data:image/webp;base64,UklGRAAA" onerror="x' }],
    ['a huge picture', { kind: 'picture', src: `data:image/webp;base64,UklGR${'A'.repeat(200_000)}` }],
    ['an unknown drawing', { kind: 'builtin', id: 'constructor' }],
    ['something else', 'sun'],
  ])('ignores %s', (_name, value) => {
    expect(parseEmblem(value)).toBeNull();
  });

  it('survives broken storage', () => {
    localStorage.setItem(EMBLEM_STORAGE, '{oops');
    expect(loadEmblem().emblem).toBeNull();
  });

  it('keeps a picture from before cloud emblems on the device', () => {
    const picture = { kind: 'picture', src: 'data:image/jpeg;base64,/9j/4AAQ' };
    localStorage.setItem(EMBLEM_STORAGE, JSON.stringify(picture));
    expect(loadEmblem()).toEqual({ emblem: picture, mayTravel: false });
  });
});

describe('emblem from a file', () => {
  const drawImage = vi.fn();
  let encoded: (type: string) => Blob | null;

  beforeEach(() => {
    encoded = (type) => new Blob([new Uint8Array(type === 'image/webp' ? WEBP : JPEG)], { type });
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => ({ width: 400, height: 200, close: vi.fn() })),
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillRect: vi.fn(),
      drawImage,
    } as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done, type) => done(encoded(type!)));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    drawImage.mockClear();
  });

  it('knows raster images by their first bytes', () => {
    expect(sniffImageType(new Uint8Array(PNG))).toBe('image/png');
    expect(sniffImageType(new Uint8Array(JPEG))).toBe('image/jpeg');
    expect(sniffImageType(new Uint8Array(WEBP))).toBe('image/webp');
    expect(sniffImageType(new TextEncoder().encode('<svg xmlns='))).toBeNull();
    expect(sniffImageType(new TextEncoder().encode('GIF89a000000'))).toBeNull();
  });

  it('crops the centre of tall and wide pictures', () => {
    expect(centreCrop(400, 200)).toEqual({ x: 100, y: 0, side: 200 });
    expect(centreCrop(90, 150)).toEqual({ x: 0, y: 30, side: 90 });
  });

  it('re-encodes a picture as a small square WebP', async () => {
    const src = await emblemFromFile(fileOf(JPEG));
    expect(src).toMatch(/^data:image\/webp;base64,/);
    expect(parseEmblem({ kind: 'picture', src })).not.toBeNull();
    expect(drawImage.mock.calls[0]!.slice(1)).toEqual([100, 0, 200, 200, 0, 0, EMBLEM_SIZE, EMBLEM_SIZE]);
  });

  it('falls back to JPEG where the browser cannot write WebP', async () => {
    encoded = (type) => new Blob(['tiny'], { type: type === 'image/webp' ? 'image/png' : type });
    expect(await emblemFromFile(fileOf(PNG))).toMatch(/^data:image\/jpeg;base64,/);
  });

  it('never keeps a result over the cap', async () => {
    encoded = (type) => new Blob(['x'.repeat(MAX_EMBLEM_BYTES + 1)], { type });
    await expect(emblemFromFile(fileOf(PNG))).rejects.toMatchObject({ problem: 'read' });
  });

  it('refuses heavy files, other formats and broken pictures', async () => {
    const heavy = fileOf(PNG);
    Object.defineProperty(heavy, 'size', { value: MAX_SOURCE_BYTES + 1 });
    await expect(emblemFromFile(heavy)).rejects.toMatchObject({ problem: 'size' });
    await expect(emblemFromFile(fileOf([1, 2, 3]))).rejects.toMatchObject({ problem: 'type' });
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('broken')));
    await expect(emblemFromFile(fileOf(PNG))).rejects.toMatchObject({ problem: 'read' });
  });
});
