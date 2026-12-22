import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { initGame } from '@republica/game-engine';
import { NewspaperFront } from '../newspaper/NewspaperFront.js';
import { StatBoxes } from '../newspaper/StatBoxes.js';
import { buildViralText } from '../gameOverCopy.js';

vi.mock('../../../components/illustrations/PixelPortrait.js', () => ({ PixelPortrait: () => null }));

afterEach(cleanup);

const gameState = { ...initGame('normal', 42), turn: 40 };

describe('game over copy', () => {
  it('has a front page for the deflationary spiral', () => {
    render(<NewspaperFront turn={20} reason="deflation_spiral" presidentId="populista" isWin={false} />);
    expect(screen.getByText(/ESPIRAL DEFLACIONARIA/)).toBeInTheDocument();
    expect(screen.getByText(/nadie compra ni invierte/)).toBeInTheDocument();
  });

  it('shares a win as a completed term, not as a collapse', () => {
    const text = buildViralText(gameState, 'term_complete', 'populista', '');
    expect(text).toContain('sobrevivió 40 turnos y completó el mandato.');
    expect(text).not.toContain('colapsar');
  });

  it('shares a defeat with its cause in words', () => {
    const text = buildViralText(gameState, 'deflation_spiral', 'populista', '');
    expect(text).toContain('antes de colapsar por una espiral deflacionaria.');
  });

  it('reports the turns played without an unreachable total', () => {
    render(<StatBoxes gameState={gameState} isWin />);
    expect(screen.getByText('40')).toBeInTheDocument();
    expect(screen.queryByText(/\/50/)).toBeNull();
  });
});
