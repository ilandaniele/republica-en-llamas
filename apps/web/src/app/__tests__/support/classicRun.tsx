import { cleanup, render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LazyMotion, domAnimation } from 'framer-motion';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { createRng } from '@republica/game-engine';
import type { Difficulty, ScenarioId } from '@republica/game-engine';
import { useGameStore } from '../../../stores/gameStore.js';
import CrisisScreen from '../../../features/game/CrisisScreen.js';
import GameScreen from '../../../features/game/GameScreen.js';
import GameOverScreen from '../../../features/game-over/GameOverScreen.js';

const TEXT_ATTRIBUTES = ['aria-label', 'title', 'alt', 'placeholder'];
const MAX_TURNS = 60;

export interface ClassicRun {
  seed: number;
  difficulty: Difficulty;
  presidentId: string;
  scenarioId: ScenarioId | null;
}

/** Every text a player can see or hear from a screen reader. */
export function readableTexts(root: Element): string[] {
  const texts: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) texts.push(walker.currentNode.textContent ?? '');
  for (const element of root.querySelectorAll('*'))
    for (const attribute of TEXT_ATTRIBUTES) texts.push(element.getAttribute(attribute) ?? '');
  return texts.map((text) => text.trim()).filter(Boolean);
}

export function renderScreen(screen: ReactNode) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <LazyMotion features={domAnimation}>{screen}</LazyMotion>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

export function textsOf(screen: ReactNode): string[] {
  const texts = readableTexts(renderScreen(screen).container);
  cleanup();
  return texts;
}

const store = () => useGameStore.getState();

function decide(rng: () => number) {
  const card = store().currentCard!;
  if (card.isLaw) store().resolveCongressSession(card.id, { actions: [], swingChoices: [] });
  else store().selectChoice(card.id, Math.floor(rng() * card.choices.length));
}

/** Plays a whole run with seeded choices and returns the texts of every screen along the way. */
export async function playClassicRun({ seed, difficulty, ...setup }: ClassicRun): Promise<string[]> {
  const rng = createRng(seed);
  const texts: string[] = [];
  useGameStore.setState({ ...setup, tutorialComplete: true, personalBest: { turns: 3, score: 1234 } });
  await store().startNewGame(difficulty);
  for (let turn = 0; turn < MAX_TURNS && !store().gameState!.isGameOver; turn++) {
    decide(rng);
    texts.push(...textsOf(<GameScreen />));
    store().confirmChoice();
    if (store().showCrisisScreen) texts.push(...textsOf(<CrisisScreen />));
    texts.push(...textsOf(<GameScreen />));
    store().dismissTransition();
  }
  return [...texts, ...textsOf(<GameOverScreen />)];
}
