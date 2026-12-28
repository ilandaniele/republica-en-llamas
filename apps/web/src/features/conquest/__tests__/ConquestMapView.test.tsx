import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createConquestGame } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import { ConquestMapView } from '../../../components/country-map/map/ConquestMapView.js';
import {
  MAP_VIEW_KEY,
  loadMapViewMode,
  saveMapViewMode,
  supportsWebGL,
} from '../../../components/country-map/map/mapViewMode.js';

const map3d = vi.hoisted(() => ({ imports: 0, fail: false }));

vi.mock('../../../components/country-map/map3d/prepare.js', () => ({ prepareMap: async () => undefined }));
vi.mock('../../../components/country-map/map3d/ConquestMap3D.js', () => {
  map3d.imports += 1;
  return {
    default: ({ selected }: { selected: string | null }) => {
      if (map3d.fail) throw new Error('WebGL context lost');
      return <div data-testid="map-3d">{selected}</div>;
    },
  };
});

const game = createConquestGame(3, { playerName: 'Ana', home: '14' });
const realGetContext = HTMLCanvasElement.prototype.getContext;

function enableWebGL() {
  vi.stubGlobal('WebGL2RenderingContext', function WebGL2RenderingContext() {});
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
    getExtension: () => ({ loseContext: vi.fn() }),
  })) as unknown as typeof realGetContext;
}

function mount() {
  return render(<ConquestMapView game={game} selected="14" onSelect={vi.fn()} />);
}

const button = (name: string) => screen.getByRole('button', { name });

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  await initI18n();
  map3d.fail = false;
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  HTMLCanvasElement.prototype.getContext = realGetContext;
});

describe('map view preference', () => {
  it('starts on 3D only where the device draws it well', () => {
    expect(loadMapViewMode()).toBe('2d');
    enableWebGL();
    expect(loadMapViewMode()).toBe('3d');
    vi.stubGlobal('navigator', { ...navigator, connection: { saveData: true } });
    expect(loadMapViewMode()).toBe('2d');
  });

  it('persists the choice and ignores unknown values', () => {
    enableWebGL();
    saveMapViewMode('2d');
    expect(loadMapViewMode()).toBe('2d');
    saveMapViewMode('3d');
    expect(localStorage.getItem(MAP_VIEW_KEY)).toBe('3d');
    expect(loadMapViewMode()).toBe('3d');
    localStorage.setItem(MAP_VIEW_KEY, 'vr');
    expect(loadMapViewMode()).toBe('3d');
  });

  it('detects WebGL 2 only when the browser provides it', () => {
    expect(supportsWebGL()).toBe(false);
    enableWebGL();
    expect(supportsWebGL()).toBe(true);
  });
});

describe('ConquestMapView', () => {
  it('shows the 2D map and loads the 3D chunk only after choosing 3D', async () => {
    enableWebGL();
    saveMapViewMode('2d');
    const { container } = mount();
    expect(container.querySelectorAll('[data-province]')).toHaveLength(24);
    expect(button('2D')).toHaveAttribute('aria-pressed', 'true');
    expect(map3d.imports).toBe(0);

    fireEvent.click(button('3D'));

    expect(await screen.findByTestId('map-3d')).toHaveTextContent('14');
    expect(map3d.imports).toBe(1);
    expect(button('3D')).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('[data-province]')).toBeNull();
    expect(localStorage.getItem(MAP_VIEW_KEY)).toBe('3d');

    fireEvent.click(button('2D'));
    expect(container.querySelectorAll('[data-province]')).toHaveLength(24);
    expect(localStorage.getItem(MAP_VIEW_KEY)).toBe('2d');
  });

  it('restores a saved 3D choice', async () => {
    enableWebGL();
    localStorage.setItem(MAP_VIEW_KEY, '3d');
    mount();
    expect(await screen.findByTestId('map-3d')).toBeInTheDocument();
  });

  it('stays on 2D and disables 3D without WebGL, even with a saved 3D choice', () => {
    localStorage.setItem(MAP_VIEW_KEY, '3d');
    const { container } = mount();
    expect(button('3D')).toBeDisabled();
    expect(button('2D')).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelectorAll('[data-province]')).toHaveLength(24);
    expect(screen.queryByTestId('map-3d')).toBeNull();
  });

  it('falls back to the 2D map when the 3D view crashes', async () => {
    enableWebGL();
    map3d.fail = true;
    saveMapViewMode('2d');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { container } = mount();

    await act(async () => fireEvent.click(button('3D')));

    expect(
      await screen.findByText('No pudimos abrir la vista 3D. Seguís en el mapa 2D.'),
    ).toBeInTheDocument();
    expect(container.querySelectorAll('[data-province]')).toHaveLength(24);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
    error.mockRestore();
  });
});
