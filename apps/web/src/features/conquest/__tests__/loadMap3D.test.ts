import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { prefetchMap } from '../../../components/country-map/map/loadMap3D.js';
import { MAP_VIEW_KEY } from '../../../components/country-map/map/mapViewMode.js';

const prepareMap = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock('../../../components/country-map/map3d/prepare.js', () => ({ prepareMap }));
vi.mock('../../../components/country-map/map3d/ConquestMap3D.js', () => ({ default: () => null }));

const realGetContext = HTMLCanvasElement.prototype.getContext;

beforeEach(() => {
  vi.stubGlobal('WebGL2RenderingContext', function WebGL2RenderingContext() {});
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({ getExtension: () => null })) as never;
});

afterEach(() => {
  vi.unstubAllGlobals();
  HTMLCanvasElement.prototype.getContext = realGetContext;
  localStorage.clear();
  prepareMap.mockClear();
});

it('leaves the 3D map alone for players who use the 2D one', async () => {
  localStorage.setItem(MAP_VIEW_KEY, '2d');
  prefetchMap();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(prepareMap).not.toHaveBeenCalled();
});

it('builds the land ahead of time for players whose map opens in 3D', async () => {
  localStorage.setItem(MAP_VIEW_KEY, '3d');
  prefetchMap();
  await vi.waitFor(() => expect(prepareMap).toHaveBeenCalledOnce());
});
