import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createConquestGame } from '@republica/game-engine';
import type { ConquestPlayer, ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import { useConquestStore } from '../conquestStore.js';
import { CareerTrack } from '../politics/CareerTrack.js';
import { OfficeChoice } from '../politics/OfficeChoice.js';
import { SectionAction } from '../politics/SectionAction.js';

function game(player: Partial<ConquestPlayer>): ConquestState {
  const base = createConquestGame(3, { playerName: 'Ana', home: '14' });
  return { ...base, player: { ...base.player, funds: 100, renown: 100, ...player } };
}

const current = () => useConquestStore.getState().game!;

function mountChoice(state: ConquestState) {
  useConquestStore.setState({ game: state });
  return render(<OfficeChoice game={state} />);
}

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  await initI18n();
});

afterEach(cleanup);

describe('the way up to the presidency', () => {
  it('says which step comes next', () => {
    const { rerender } = render(<CareerTrack game={game({})} />);
    expect(screen.getByText('Paso 1 de 6.')).toBeInTheDocument();
    rerender(<CareerTrack game={game({ party: 'pj' })} />);
    expect(screen.getByText('Paso 2 de 6.')).toBeInTheDocument();
    rerender(<CareerTrack game={game({ party: 'pj', office: 'gobernador' })} />);
    expect(screen.getByText('Paso 6 de 6.')).toBeInTheDocument();
  });

  it('leaves once the player has reached the top', () => {
    const { container } = render(<CareerTrack game={game({ party: 'pj', office: 'senador' })} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('puts the player before the members of the local section', () => {
    const member = game({ party: 'pj' });
    useConquestStore.setState({ game: member });
    render(<SectionAction game={member} />);
    fireEvent.click(screen.getByRole('button', { name: /sección/i }));
    expect(current().politics!.section).toMatchObject({ party: 'pj' });
  });

  it('lets a governor choose between Congress and the presidency', () => {
    mountChoice(game({ party: 'pj', office: 'gobernador' }));
    for (const office of [/senador/i, /diputado/i, /presidente/i])
      expect(screen.getByRole('button', { name: office })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: /senador/i }));
    expect(current().player.candidacy).toBe('senador');
  });

  it('folds away the offices already held and warns about leaving the seat', () => {
    const { container } = mountChoice(game({ party: 'pj', office: 'senador' }));
    expect(container.querySelector('.career-warning')).toHaveTextContent(/senador/i);
    const others = container.querySelector<HTMLElement>('.career-others')!;
    expect(within(others).getAllByRole('button', { hidden: true })).toHaveLength(3);
  });

  it('says how much fame an office still asks for', () => {
    mountChoice(game({ party: 'pj', office: 'gobernador', renown: 46 }));
    expect(screen.getByRole('button', { name: /senador/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /diputado/i })).toBeEnabled();
  });
});
