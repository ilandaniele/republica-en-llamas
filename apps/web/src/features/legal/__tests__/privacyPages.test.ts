import { describe, expect, it } from 'vitest';
import englishHtml from '../../../../public/privacy.html?raw';
import spanishHtml from '../../../../public/privacidad.html?raw';

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const spanish = parse(spanishHtml);
const english = parse(englishHtml);

const linkTo = (page: Document, selector: string) => page.querySelector(selector)?.getAttribute('href');

describe('privacy pages', () => {
  it('link to each other', () => {
    expect(linkTo(spanish, 'a[hreflang="en"]')).toBe('/privacy.html');
    expect(linkTo(english, 'a[hreflang="es"]')).toBe('/privacidad.html');
  });

  it('cover the same sections and items', () => {
    const outline = (page: Document) =>
      [...page.querySelectorAll('h1, h2, p, li')].map(({ tagName }) => tagName);
    expect(outline(english)).toEqual(outline(spanish));
  });

  it.each([
    ['es', spanish],
    ['en', english],
  ])('style the %s page without the inline styles the CSP blocks', (language, page) => {
    expect(page.documentElement.lang).toBe(language);
    expect(page.querySelector('style, [style]')).toBeNull();
    expect(linkTo(page, 'link[rel="stylesheet"]')).toBe('/privacidad.css');
  });
});
