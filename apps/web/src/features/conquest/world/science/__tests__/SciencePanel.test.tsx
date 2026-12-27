import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TECHNOLOGIES, isInvented } from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import { useConquestStore } from '../../../conquestStore.js';
import { SciencePanel } from '../SciencePanel.js';
import { BRANCHES, CONNECTORS, pathTo, placedIn } from '../techTree.js';
import { civilianGame, eraGame, presidentGame, withWorldPart } from './worldGame.js';

function LivePanel() {
  return <SciencePanel game={useConquestStore((s) => s.game)!} />;
}

function mount(game: ConquestState) {
  act(() => useConquestStore.setState({ game }));
  return render(<LivePanel />);
}

const tree = () => within(screen.getByRole('group', { name: 'Árbol de tecnologías' }));
const node = (name: string) => tree().getByRole('button', { name: new RegExp(`^${name}`) });
const detail = (name: string) => within(screen.getByRole('region', { name }));

describe('Technology tree', () => {
  it('gives every technology its own place and a line to each need', () => {
    const places = BRANCHES.flatMap(placedIn).map(({ x, y }) => `${x}/${y}`);
    expect(new Set(places).size).toBe(TECHNOLOGIES.length);
    expect(CONNECTORS).toHaveLength(TECHNOLOGIES.reduce((sum, { needs }) => sum + needs.length, 0));
  });

  it('follows the needs back to the start, across branches', () => {
    expect([...pathTo('drones')].sort()).toEqual([
      'drones',
      'electronics',
      'logistics',
      'professional_army',
      'public_universities',
    ]);
  });
});

describe('Science panel', () => {
  it('starts the technology the president chooses', () => {
    mount(presidentGame());
    expect(screen.getByRole('heading', { name: 'No se investiga nada' })).toBeInTheDocument();
    fireEvent.click(node('Ferrocarriles'));
    expect(node('Ferrocarriles')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(detail('Ferrocarriles').getByRole('button', { name: 'Investigar' }));
    expect(useConquestStore.getState().game!.world!.research.current).toBe('railways');
    expect(screen.getByRole('heading', { name: 'Se investiga: Ferrocarriles' })).toBeInTheDocument();
    expect(node('Ferrocarriles')).toHaveAccessibleName(/En marcha Faltan? \d+ turnos?/);
    expect(screen.queryByRole('button', { name: 'Investigar' })).not.toBeInTheDocument();
  });

  it('says why a technology is locked and lights the way to it', () => {
    mount(presidentGame());
    expect(node('Drones')).toHaveAccessibleName(/Bloqueada/);
    fireEvent.click(node('Drones'));
    const drones = detail('Drones');
    expect(drones.getByRole('button', { name: 'Investigar' })).toBeDisabled();
    expect(drones.getByRole('button', { name: 'Investigar' })).toHaveAccessibleDescription(/tecnología/);
    expect(node('Logística militar')).toHaveAttribute('data-path', 'true');
    expect(node('Ferrocarriles')).toHaveAttribute('data-path', 'false');
    fireEvent.click(drones.getByRole('button', { name: /^Electrónica/ }));
    expect(node('Electrónica')).toHaveAttribute('aria-pressed', 'true');
  });

  it('says in an old era when each thing arrives, and stops when nothing is left to invent', () => {
    const game = eraGame('yrigoyen_1930');
    const { unmount } = mount(game);
    expect(node('Drones')).toHaveAccessibleName(/Todavía no se inventó.*1995/);
    fireEvent.click(node('Drones'));
    expect(screen.queryByRole('button', { name: 'Investigar' })).not.toBeInTheDocument();
    unmount();
    const done = TECHNOLOGIES.filter(({ id }) => isInvented(game, id)).map(({ id }) => id);
    mount(withWorldPart(game, { research: { done, current: null, progress: 0 } }));
    expect(screen.getByRole('heading', { name: 'No hay nada nuevo para investigar' })).toBeInTheDocument();
  });

  it('is only to look at for anyone but the president', () => {
    const research = { done: ['logistics'], current: 'electronics', progress: 4 };
    mount(withWorldPart(civilianGame(), { research }));
    expect(screen.getByText(/La investigación la dirige el presidente/)).toBeInTheDocument();
    expect(node('Logística militar')).toHaveAccessibleName(/Lista/);
    fireEvent.click(node('Ferrocarriles'));
    expect(screen.queryByRole('button', { name: 'Investigar' })).not.toBeInTheDocument();
  });
});
