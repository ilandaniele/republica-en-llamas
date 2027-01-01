import { PerspectiveCamera, Scene } from 'three';
import type { WebGLRenderer } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crags, ruggedness } from '../../../components/country-map/map3d/crags.js';
import { AtmospherePass } from '../../../components/country-map/map3d/graphics/AtmospherePass.js';
import { FilmPass } from '../../../components/country-map/map3d/graphics/FilmPass.js';
import { GlowPass } from '../../../components/country-map/map3d/graphics/GlowPass.js';
import {
  SlowFrames,
  initialQuality,
  rememberQuality,
} from '../../../components/country-map/map3d/graphics/quality.js';
import { PATCH, PATCH_TUFTS, growPatch } from '../../../components/country-map/map3d/graphics/grassField.js';
import { ribbonGeometry } from '../../../components/country-map/map3d/ribbon.js';
import { RingBands } from '../../../components/country-map/map3d/ringBands.js';
import { pointInRing } from '../../../components/country-map/map/rings.js';
import { terrainY } from '../../../components/country-map/map3d/terrainMesh.js';
import { toWorld } from '../../../components/country-map/map3d/world.js';
import { project } from '../../../components/country-map/map/geography.js';

const ACONCAGUA = project(-70.01, -32.65);
const PAMPA = project(-62, -35.5);
const patchAt = ([x, y]: readonly [number, number]) =>
  toWorld(x, y).map((value) => Math.floor(value / PATCH)) as [number, number];
const nowhere = () => false;

describe('crags', () => {
  it('break the Andes and leave the pampas alone', () => {
    expect(ruggedness(...ACONCAGUA)).toBeGreaterThan(0.5);
    expect(ruggedness(...PAMPA)).toBe(0);
    expect(crags(...PAMPA)).toBe(0);
  });

  it('give the same mountain every time', () => {
    expect(crags(...ACONCAGUA)).toBe(crags(...ACONCAGUA));
  });
});

describe('beaches', () => {
  it('bring the land down to the water where there is no town', () => {
    const shore = project(-57.0, -37.1);
    expect(terrainY(...shore)).toBeLessThan(terrainY(...PAMPA));
    expect(terrainY(...shore)).toBeGreaterThan(0);
  });
});

describe('grass', () => {
  it('covers the pampas and stands on the ground', () => {
    const tufts = growPatch(...patchAt(PAMPA), nowhere);
    expect(tufts.length).toBeGreaterThan(PATCH_TUFTS * 0.3);
    expect(tufts.length).toBeLessThanOrEqual(PATCH_TUFTS);
    expect(tufts.every(({ elements }) => elements[13]! > 0)).toBe(true);
  });

  it('does not grow at sea, on peaks or where the ground is cleared', () => {
    expect(growPatch(...patchAt(project(-52, -45)), nowhere)).toHaveLength(0);
    expect(growPatch(...patchAt(ACONCAGUA), nowhere)).toHaveLength(0);
    expect(growPatch(...patchAt(PAMPA), () => true)).toHaveLength(0);
  });
});

describe('rivers', () => {
  it('know how far down the stream each point is, so the current can run', () => {
    const geometry = ribbonGeometry([{ line: [PAMPA, [PAMPA[0] + 10, PAMPA[1]]], reach: 1 }], 0, 0, () => 0);
    const { along } = geometry.attributes;
    const last = along!.count - 1;
    expect(along!.getY(0)).toBe(0);
    expect(along!.getY(last)).toBeCloseTo(10);
    expect(Math.abs(along!.getX(last))).toBe(1.5);
    geometry.dispose();
  });
});

describe('graphics quality', () => {
  afterEach(() => {
    sessionStorage.clear();
    vi.unstubAllGlobals();
  });
  const drawnBy = (renderer: string) =>
    ({
      getContext: () => ({ getExtension: () => ({}), getParameter: () => renderer }),
    }) as unknown as WebGLRenderer;

  it('remembers what the machine could not keep up with', () => {
    rememberQuality('light');
    expect(initialQuality(drawnBy('NVIDIA'))).toBe('light');
  });

  it('keeps the light look where there is no graphics card', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    vi.stubGlobal('navigator', { hardwareConcurrency: 8 });
    expect(initialQuality(drawnBy('Google SwiftShader'))).toBe('light');
    expect(initialQuality(drawnBy('Intel Graphics'))).toBe('high');
  });

  it('asks for the graphics card once, because the answer stops the drawing', () => {
    const getParameter = vi.fn(() => 'Intel Graphics');
    const gl = {
      getContext: () => ({ getExtension: () => ({}), getParameter }),
    } as unknown as WebGLRenderer;
    initialQuality(gl);
    initialQuality(gl);
    expect(getParameter).toHaveBeenCalledTimes(1);
  });

  it('calls frames slow only after a long run of them', () => {
    const frames = new SlowFrames();
    const run = (seconds: number, count: number) =>
      Array.from({ length: count }, () => frames.add(seconds)).some(Boolean);
    expect(run(0.06, 39)).toBe(false);
    expect(run(0.06, 1)).toBe(true);
    expect(run(0.016, 200)).toBe(false);
  });

  it('does not take a pause for a slow frame', () => {
    const frames = new SlowFrames();
    expect(Array.from({ length: 100 }, () => frames.add(2)).some(Boolean)).toBe(false);
  });
});

describe('ring bands', () => {
  const ring: [number, number][] = [
    [0, 0],
    [10, 0],
    [10, 10],
    [5, 4],
    [0, 10],
  ];
  const bands = new RingBands(ring, 3);

  it('answer the same as the whole ring', () => {
    for (let x = -1.5; x < 12; x++) {
      for (let y = -1.5; y < 12; y++)
        expect(bands.contains([x, y]), `${x},${y}`).toBe(pointInRing([x, y], ring));
    }
  });

  it('tell how close the outline passes', () => {
    expect(bands.isNear([5, 1], 1.5)).toBe(true);
    expect(bands.isNear([5, 2], 1.5)).toBe(false);
  });
});

describe('screen effects', () => {
  it('never swap the targets: only one of them has the depth the scene needs', () => {
    const [scene, camera] = [new Scene(), new PerspectiveCamera()];
    const [air, glow] = [new AtmospherePass(scene, camera), new GlowPass()];
    const passes = [air, glow, new FilmPass(scene, camera, air.texture, glow.texture)];
    expect(passes.map(({ needsSwap }) => needsSwap)).toEqual([false, false, false]);
  });
});
