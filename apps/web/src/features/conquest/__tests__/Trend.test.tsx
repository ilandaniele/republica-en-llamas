import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useConquestStore } from '../conquestStore.js';
import { Trend } from '../Trend.js';
import '../../../lib/i18n.js';

describe('Trend', () => {
  it('says which way a figure went and whether that is bad', () => {
    const { container } = render(<Trend change={3} isWorseUp />);
    expect(screen.getByText('subió 3 desde el turno pasado')).toBeInTheDocument();
    expect(container.querySelector('.trend')).toHaveAttribute('data-tone', 'bad');
  });

  it('stays quiet when nothing moved', () => {
    const { container } = render(<Trend change={0.2} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('remembers the last turn until another game starts', () => {
    const { start, endTurn } = useConquestStore.getState();
    start({ playerName: 'Ana', home: '14' });
    const { game } = useConquestStore.getState();
    endTurn();
    expect(useConquestStore.getState().lastTurn).toBe(game);
    start({ playerName: 'Ana', home: '14' });
    expect(useConquestStore.getState().lastTurn).toBeNull();
  });
});
