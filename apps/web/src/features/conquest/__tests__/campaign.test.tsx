import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CHAPTER_REWARD, createConquestGame } from '@republica/game-engine';
import type { CampaignProgress, ConquestState } from '@republica/game-engine';
import { initI18n } from '../../../lib/i18n.js';
import { Campaign } from '../campaign/Campaign.js';
import { ChapterDialog } from '../campaign/ChapterDialog.js';
import { GoalBar } from '../campaign/GoalBar.js';
import { GoalNotice } from '../campaign/GoalNotice.js';
import { campaignMedals } from '../campaign/medals.js';
import { useConquestStore } from '../conquestStore.js';
import { useWorldStore } from '../world/worldStore.js';

vi.mock('../../../lib/analytics.js', () => ({ trackGameStarted: vi.fn() }));

const PEOPLE = { id: 'people', chapter: 0, met: [] } as const satisfies CampaignProgress;

function story(campaign: CampaignProgress, player: Partial<ConquestState['player']> = {}): ConquestState {
  const game = createConquestGame(3, { playerName: 'Ana', home: '14', world: true, character: 'neighbour' });
  return {
    ...game,
    pendingEvent: null,
    player: { ...game.player, ...player },
    world: { ...game.world!, cards: [], campaign },
  };
}

const playing = (game: ConquestState) => act(() => useConquestStore.setState({ game }));
const hireSecurity = () => act(() => useConquestStore.getState().act({ type: 'hire_security' }));
const state = () => useConquestStore.getState();

beforeEach(async () => {
  localStorage.clear();
  localStorage.setItem('language', 'es');
  useConquestStore.setState({ game: null, feat: null, closedChapters: [] });
  await initI18n();
});

describe('the campaign on screen', () => {
  it('shows the chapter, its goals and how to meet each one', () => {
    render(<Campaign game={story({ ...PEOPLE, met: ['trip'] })} />);
    expect(screen.getByRole('heading', { name: 'Los primeros pasos' })).toBeInTheDocument();
    expect(screen.getByText('Capítulo 1 de 5')).toBeInTheDocument();
    expect(screen.getByText('Meta cumplida')).toBeInTheDocument();
    expect(screen.getByText('Juntá 50 de plata')).toBeInTheDocument();
    expect(screen.getByText(/Trabajá o recaudá fondos/)).toBeInTheDocument();
  });

  it('opens the whole campaign from the bar over the map', () => {
    render(<GoalBar game={story({ ...PEOPLE, met: ['trip'] })} />);
    fireEvent.click(screen.getByRole('button', { name: /Los primeros pasos, 1 de 3 metas/ }));
    expect(useWorldStore.getState().panel).toBe('campaign');
  });
});

describe('what an order does for the campaign', () => {
  it('tells a goal once', () => {
    playing(story(PEOPLE, { funds: 90, renown: 0 }));
    render(<GoalNotice />);
    hireSecurity();
    expect(screen.getByRole('status')).toHaveTextContent('Meta cumplida: Juntá 50 de plata');
    act(() => state().toldFeat());
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('celebrates a chapter with what it earned and what comes next', () => {
    playing(story({ ...PEOPLE, met: ['trip', 'renown'] }, { funds: 90 }));
    hireSecurity();
    expect(state().closedChapters).toEqual(['first_steps']);
    render(<ChapterDialog game={state().game!} chapter="first_steps" />);
    const dialog = screen.getByRole('dialog', { name: /Los primeros pasos/ });
    expect(dialog).toHaveTextContent(`+${CHAPTER_REWARD.funds} plata`);
    expect(dialog).toHaveTextContent('Que te conozcan');
    fireEvent.click(screen.getByRole('button', { name: 'Ir por el próximo capítulo' }));
    expect(state().closedChapters).toEqual([]);
    expect(campaignMedals()).toEqual([]);
  });

  it('gives a medal for the last chapter', () => {
    playing(story({ ...PEOPLE, chapter: 4, met: ['approval', 'laws'] }, { office: 'presidente', funds: 90 }));
    hireSecurity();

    expect(campaignMedals()).toEqual(['neighbour']);
  });
});
