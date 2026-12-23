import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { SceneBackdrop } from '../SceneBackdrop.js';

const visibleScene = (container: HTMLElement) =>
  container.querySelector('picture[data-visible="true"] img')?.getAttribute('src');

it('keeps the current scene in view until the next one has loaded', () => {
  const { container, rerender } = render(<SceneBackdrop scene="plaza" />);
  expect(visibleScene(container)).toBe('/scenes/plaza-wide.webp');

  rerender(<SceneBackdrop scene="mesa" />);
  expect(visibleScene(container)).toBe('/scenes/plaza-wide.webp');

  fireEvent.load(container.querySelector('img[src="/scenes/mesa-wide.webp"]')!);
  expect(visibleScene(container)).toBe('/scenes/mesa-wide.webp');
});

it('gives phones the tall crop', () => {
  const { container } = render(<SceneBackdrop scene="balcon" />);
  expect(container.querySelector('source')).toHaveAttribute('srcset', '/scenes/balcon-tall.webp');
});
