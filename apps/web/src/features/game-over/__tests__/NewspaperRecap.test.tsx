import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { es } from '@republica/game-engine/i18n/es';
import { NewspaperRecap } from '../newspaper/NewspaperRecap.js';

describe('NewspaperRecap', () => {
  it('prints the key decisions with their card and choice', () => {
    render(
      <NewspaperRecap
        history={[{ turn: 7, cardId: 'eco_001', choiceIndex: 1, effectsApplied: { inflationDelta: 12 } }]}
      />,
    );
    expect(screen.getByText('Las decisiones que marcaron el mandato')).toBeTruthy();
    expect(screen.getByText('Turno 7.')).toBeTruthy();
    expect(screen.getByText(`«${es['event.eco_001.choice_b']}»`)).toBeTruthy();
  });

  it('renders nothing without decisions', () => {
    const { container } = render(<NewspaperRecap history={[]} />);
    expect(container.innerHTML).toBe('');
  });
});
