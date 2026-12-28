import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { createConquestGame } from '@republica/game-engine';
import type { ConquestProvince } from '@republica/game-engine';
import { MapLegend } from '../../../components/country-map/MapLegend.js';
import { LensPicker } from '../../../components/country-map/map/LensPicker.js';
import { LENS_STEPS, lensStep } from '../../../components/country-map/map/mapLens.js';
import '../../../lib/i18n.js';

const game = createConquestGame(7, { playerName: 'Ana', home: '14' });
const cordoba = game.provinces['14']!;
const at = (change: Partial<ConquestProvince>): ConquestProvince => ({ ...cordoba, ...change });

describe('the lenses of the map', () => {
  it('tells how far each province is from a revolt', () => {
    expect(lensStep('unrest', game, at({ unrest: 5 })).name).toBe('conquest.unrest.calm');
    expect(lensStep('unrest', game, at({ unrest: 100 })).name).toBe('conquest.unrest.revolt');
  });

  it('shows no support for whoever has no party', () => {
    expect(game.player.party).toBeNull();
    expect(lensStep('support', game, cordoba).name).toMatch(/\.low$/);
  });

  it('tells a province your party leads from one it is about to win', () => {
    const [mine, rival] = Object.keys(cordoba.support) as (keyof ConquestProvince['support'])[];
    const state = { ...game, player: { ...game.player, party: mine! } };
    const none = Object.fromEntries(Object.keys(cordoba.support).map((id) => [id, 0]));
    const share = (own: number, other: number) =>
      at({ support: { ...none, [mine!]: own, [rival!]: other } as ConquestProvince['support'] });
    expect(lensStep('support', state, share(50, 30)).name).toMatch(/\.lead$/);
    expect(lensStep('support', state, share(45, 50)).name).toMatch(/\.close$/);
    expect(lensStep('support', state, share(20, 60)).name).toMatch(/\.growing$/);
  });

  it.each(['support', 'unrest', 'crime'] as const)('names every colour of %s in the legend', (lens) => {
    render(<MapLegend game={game} lens={lens} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(LENS_STEPS[lens].length);
    for (const item of items) expect(item.textContent).not.toMatch(/conquest\./);
  });

  it('changes what the colours tell', () => {
    const onChange = vi.fn();
    render(<LensPicker lens="party" onChange={onChange} />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Colores' }), { target: { value: 'crime' } });
    expect(onChange).toHaveBeenCalledWith('crime');
  });
});
