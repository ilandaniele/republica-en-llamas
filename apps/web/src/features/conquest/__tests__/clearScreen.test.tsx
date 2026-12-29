import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createConquestGame, joinWorld } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { i18n, initI18n } from '../../../lib/i18n.js';
import { HelpPanel } from '../help/HelpPanel.js';
import { TurnSteps } from '../TurnSteps.js';
import { effectMarks } from '../labels.js';
import { answeredCards, currentDeal } from '../turnDeal.js';
import { WorldHud } from '../world/WorldHud.js';
import { useWorldStore } from '../world/worldStore.js';

initI18n();
const t = i18n.t.bind(i18n);
const story = (): ConquestState => {
  const game = joinWorld(createConquestGame(3, { playerName: 'Ana', home: '14' }));
  return { ...game, pendingEvent: null, log: [], world: { ...game.world!, cards: [], dealt: {} } };
};

beforeEach(() => useWorldStore.setState({ panel: null }));
afterEach(cleanup);

describe('what an order changes', () => {
  it('tells good news from bad, whichever way the figure goes', () => {
    const tones = effectMarks(t, { renown: 2, unrest: 3, heat: -4, nation: { inflation: -1, approval: -2 } });
    expect(tones.map(({ tone }) => tone)).toEqual(['good', 'bad', 'good', 'plain', 'good', 'bad']);
  });
});

describe("the turn's cards", () => {
  it('counts the ones of the living world too', () => {
    const calm = story();
    const card = { id: 'rent_abuse', cell: calm.world!.hero.cell };
    const dealt = { ...calm, world: { ...calm.world!, cards: [card], dealt: { rent_abuse: calm.turn } } };
    expect(answeredCards(dealt)).toBe(0);
    expect(currentDeal(dealt, null)).toMatchObject({ step: 1, total: 1 });
    expect(answeredCards({ ...dealt, world: { ...dealt.world!, cards: [] } })).toBe(1);
  });

  it('says which step comes next', () => {
    const game = { ...story(), actionPoints: 0 };
    render(<TurnSteps game={game} deal={null} />);
    const steps = screen.getAllByRole('listitem');
    expect(steps).toHaveLength(3);
    expect(steps[2]).toHaveAttribute('aria-current', 'step');
    expect(within(steps[1]!).getByText('Usaste todas tus acciones')).toBeInTheDocument();
  });
});

describe('the figures over the map', () => {
  it('explains one at a press, closes with Escape and leads to the whole help', () => {
    render(<WorldHud game={story()} />);
    const inflation = screen.getByRole('button', { name: /^Inflación/ });
    fireEvent.click(inflation);
    expect(inflation).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Cuánto suben los precios/)).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByText(/Cuánto suben los precios/)).not.toBeInTheDocument();
    fireEvent.click(inflation);
    fireEvent.click(screen.getByRole('button', { name: 'Ver toda la ayuda' }));
    expect(useWorldStore.getState().panel).toBe('help');
  });

  it.each(['es', 'en'])('has every text of the help in %s', async (language) => {
    await i18n.changeLanguage(language);
    const { container } = render(<HelpPanel game={story()} />);
    expect(container.textContent).not.toMatch(/conquest\.help|\{\{/);
    await i18n.changeLanguage('es');
  });
});
