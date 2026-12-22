import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const WEB_ROOT = resolve(import.meta.dirname, '../../../web');
const read = (path: string) => readFileSync(resolve(WEB_ROOT, path), 'utf8');

const html = read('index.html');
const manifest = JSON.parse(read('public/manifest.webmanifest')) as {
  start_url: string;
  display: string;
  theme_color: string;
  icons: { src: string; sizes: string; purpose: string }[];
};

function pngSize(path: string): string {
  const png = readFileSync(resolve(WEB_ROOT, `public${path}`));
  return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
}

describe('installable web app', () => {
  it('links a manifest with everything a browser needs to install the game', () => {
    expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest" />');
    expect(manifest).toMatchObject({ start_url: '/', display: 'standalone' });
    expect(manifest.icons.map(({ sizes, purpose }) => `${sizes} ${purpose}`)).toEqual([
      '192x192 any',
      '512x512 any',
      '512x512 maskable',
    ]);
  });

  it('ships every icon with its declared size', () => {
    for (const { src, sizes } of manifest.icons) expect(pngSize(src), src).toBe(sizes);
    expect(html).toContain('<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />');
    expect(pngSize('/icons/apple-touch-icon.png')).toBe('180x180');
  });

  it('paints edge to edge without disabling zoom', () => {
    expect(html).toContain('viewport-fit=cover');
    expect(html).not.toMatch(/user-scalable|maximum-scale/);
    expect(html).toContain(`<meta name="theme-color" content="${manifest.theme_color}" />`);
  });
});

describe('static asset policy', () => {
  const headers = read('public/_headers');

  it('lets the browser load the manifest from the same origin', () => {
    expect(headers).toContain("default-src 'self'");
    expect(headers).not.toContain('manifest-src');
  });

  it('keeps the privacy page free of the inline styles it blocks', () => {
    expect(headers).toContain("style-src 'self';");
    expect(read('public/privacidad.html')).not.toContain('<style');
    expect(read('public/privacidad.css')).toContain('body');
  });
});
