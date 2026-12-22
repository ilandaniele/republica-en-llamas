import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyConquestAction, createConquestGame } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import { ConquestMap } from '../../../components/country-map/map/ConquestMap.js';
import { EFFECT_MS, EXIT_MS, resolvedSpotlight } from '../../../components/country-map/map/eventSpotlight.js';
import { UNREST_STEPS, unrestScenes } from '../../../components/country-map/map/unrestScenes.js';

const calm = createConquestGame(3, { playerName: 'Ana', home: '14' });
const flood: ConquestState = {
  ...calm,
  player: { ...calm.player, funds: 100 },
  provinces: { ...calm.provinces, '82': { ...calm.provinces['82']!, unrest: 50 } },
  pendingEvent: { cardId: 'flood', province: '82' },
};
const answered = applyConquestAction(flood, { type: 'resolve_event', choice: 0 });

describe('event spotlight', () => {
  it('reports what the answer changed in the province of the card', () => {
    expect(resolvedSpotlight(flood, answered)).toEqual({
      province: '82',
      tone: 'good',
      changes: { unrest: -8, support: 0 },
    });
  });

  it('counts support for the party of the player', () => {
    const militant = { ...flood, player: { ...flood.player, party: 'ucr' as const } };
    const after = applyConquestAction(militant, { type: 'resolve_event', choice: 0 });
    expect(resolvedSpotlight(militant, after)!.changes.support).toBeGreaterThan(0);
  });

  it('stays quiet while the card waits, when nothing changed there and across games', () => {
    expect(resolvedSpotlight(calm, answered)).toBeNull();
    expect(resolvedSpotlight(flood, { ...flood, pendingEvent: { ...flood.pendingEvent! } })).toBeNull();
    expect(resolvedSpotlight(flood, { ...flood, pendingEvent: null })).toBeNull();
    expect(resolvedSpotlight(flood, { ...answered, seed: 99 })).toBeNull();
  });
});

describe('2D map event highlight', () => {
  const highlight = () => document.querySelector('[data-event-province]');
  const viewBox = () => document.querySelector('.conquest-map-svg')!.getAttribute('viewBox');
  const map = (game: ConquestState) => <ConquestMap game={game} selected={null} onSelect={vi.fn()} />;

  beforeEach(async () => {
    localStorage.setItem('language', 'es');
    await initI18n();
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('frames the province, shows the change for a moment and returns to the previous view', () => {
    const { rerender } = render(map(calm));
    const home = viewBox();
    expect(highlight()).toBeNull();

    rerender(map(flood));
    expect(highlight()).toHaveAttribute('data-event-province', '82');
    expect(highlight()).toHaveAttribute('data-tone', 'pending');
    expect(viewBox()).not.toBe(home);

    rerender(map(answered));
    expect(highlight()).toHaveAttribute('data-tone', 'good');
    expect(highlight()).toHaveTextContent('-8 malestar');

    act(() => void vi.advanceTimersByTime(EFFECT_MS));
    expect(highlight()).toHaveAttribute('data-leaving', 'true');
    expect(viewBox()).toBe(home);

    act(() => void vi.advanceTimersByTime(EXIT_MS));
    expect(highlight()).toBeNull();
  });
});

describe('unrest scenes', () => {
  const at = (unrest: number) => unrestScenes({ force: 'state', unrest });

  it('climbs one step at a time and keeps the steps below', () => {
    expect(at(UNREST_STEPS.police - 1)).toEqual([]);
    expect(at(UNREST_STEPS.police)).toEqual(['police']);
    expect(at(UNREST_STEPS.protest)).toEqual(['police', 'protest']);
    expect(at(UNREST_STEPS.pickets)).toEqual(['police', 'protest', 'pickets']);
    expect(at(UNREST_STEPS.turmoil)).toEqual(['police', 'protest', 'pickets', 'turmoil']);
  });

  it('burns occupied provinces under patrol whatever their unrest', () => {
    for (const force of ['rebels', 'foreign', 'resistance'] as const) {
      expect(unrestScenes({ force, unrest: 0 })).toEqual(['police', 'turmoil']);
    }
  });
});
