import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LazyMotion, domAnimation } from 'framer-motion';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { initGame } from '@republica/game-engine';
import { useGameStore } from '../../../stores/gameStore.js';
import { TutorialOverlay } from '../TutorialOverlay.js';
import { VariablesPanel } from '../VariablesPanel.js';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

afterEach(() => {
  cleanup();
  useGameStore.setState({ isCrisisExpress: false, tutorialStep: 0, tutorialComplete: false });
});

describe('turn counter', () => {
  const state = { ...initGame('normal', 42), turn: 12 };

  it('counts towards the presidential election', () => {
    render(<VariablesPanel state={state} />);
    expect(screen.getByText('12/40')).toBeInTheDocument();
  });

  it('extends to the end of the lame-duck period after a lost election', () => {
    render(<VariablesPanel state={{ ...state, turn: 43, lameDuckMode: true }} />);
    expect(screen.getByText('43/47')).toBeInTheDocument();
  });

  it('counts towards the end of a crisis express run without passing it', () => {
    useGameStore.setState({ isCrisisExpress: true });
    render(<VariablesPanel state={{ ...state, turn: 16 }} />);
    expect(screen.getByText('15/15')).toBeInTheDocument();
  });
});

describe('tutorial', () => {
  function readStep(tutorialStep: number) {
    useGameStore.setState({ tutorialStep, tutorialComplete: false });
    render(
      <LazyMotion features={domAnimation}>
        <TutorialOverlay />
      </LazyMotion>,
    );
    return screen.getByRole('dialog').textContent;
  }

  it('describes the negotiation options the session offers', () => {
    const text = readStep(3);
    expect(text).toMatch(/bloque radical.*partidas.*cadena nacional.*gobernadores.*DNU/);
    expect(text).not.toMatch(/pactos políticos/);
  });

  it('says only impeachment ends the game when a crisis is ignored', () => {
    const text = readStep(4);
    expect(text).toMatch(/juicio político: si no lo frenás a tiempo, perdés el cargo/);
    expect(text).toMatch(/Las demás no terminan la partida solas/);
    fireEvent.click(screen.getByRole('button', { name: 'COMENZAR' }));
    expect(useGameStore.getState().tutorialComplete).toBe(true);
  });
});
