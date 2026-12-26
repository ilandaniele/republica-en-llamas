import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { applyChoice, getCard, initGame } from '@republica/game-engine';
import '../../../lib/i18n.js';
import { CardMemory } from '../CardMemory.js';

const game = initGame('normal', 7, 'es', undefined, 'milei');
const showSecondMeeting = (firstAnswer: number) =>
  render(
    <CardMemory card={getCard('char_sind_002')} game={applyChoice(game, 'char_sind_001', firstAnswer)} />,
  );

describe('what a continuation remembers', () => {
  it('quotes the earlier answer and says it was welcome', () => {
    showSecondMeeting(0);
    expect(screen.getByText(/Antes elegiste: “Recibirlo y escuchar sus demandas”/)).toBeInTheDocument();
    expect(screen.getByText(/Quedó conforme con vos/)).toBeInTheDocument();
  });

  it('says it was not forgiven', () => {
    showSecondMeeting(1);
    expect(screen.getByText(/No te lo perdona/)).toBeInTheDocument();
  });

  it('shows nothing on a first meeting', () => {
    const { container } = render(<CardMemory card={getCard('char_sind_001')} game={game} />);
    expect(container).toBeEmptyDOMElement();
  });
});
