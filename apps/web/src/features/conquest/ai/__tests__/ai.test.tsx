import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  GOAL_REWARD,
  WORLD_CARDS,
  capitalCell,
  createConquestGame,
  newStoryRecord,
  takesOwnAnswer,
} from '@republica/game-engine';
import type { ConquestState } from '@republica/game-engine';
import * as api from '../../../../lib/api.js';
import { i18n } from '../../../../lib/i18n.js';
import { loadConquestSave, useConquestStore } from '../../conquestStore.js';
import { GuideBox } from '../GuideBox.js';
import { OwnAnswer } from '../OwnAnswer.js';
import { loadGoal, saveGoal } from '../goalStorage.js';
import { actionName, guideActions } from '../guideActions.js';
import type { AiStatus } from '../useAi.js';

vi.mock('../../../../lib/analytics.js', () => ({
  trackGameStarted: vi.fn(),
  trackExperimentStarted: vi.fn(),
  trackPaywallShown: vi.fn(),
  getFeatureFlag: vi.fn(),
}));

const CARD_ID = WORLD_CARDS.find(({ id }) => takesOwnAnswer(id))!.id;
const base = (options: Parameters<typeof createConquestGame>[1]): ConquestState => {
  const game = createConquestGame(3, options);
  return {
    ...game,
    pendingEvent: null,
    ...(game.presidency && { presidency: { ...game.presidency, cardId: null } }),
    player: { ...game.player, funds: 90 },
    world: { ...game.world!, cards: [] },
  };
};
const CIVILIAN = base({ playerName: 'Ana', home: '14', world: true });
const PRESIDENT = base({
  playerName: 'Ana',
  home: '02',
  world: true,
  startAs: 'president',
  scenarioId: 'libertad_avanza_2023',
});
const withCard = (id: string): ConquestState => ({
  ...CIVILIAN,
  world: { ...CIVILIAN.world!, cards: [{ id, cell: capitalCell('14') }] },
});
const WITH_CARD = withCard(CARD_ID);

const READY: AiStatus = { available: true, entitled: true, leftToday: 5 };
let send: ReturnType<typeof vi.spyOn>;

async function mount(element: ReactElement, status: AiStatus | Error = READY) {
  const get = vi.spyOn(api, 'apiGet').mockImplementation(async () => {
    if (status instanceof Error) throw status;
    return status;
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(
    <QueryClientProvider client={client}>
      <MemoryRouter>{element}</MemoryRouter>
    </QueryClientProvider>,
  );
  await waitFor(() => expect(get).toHaveBeenCalledWith('ai/status'));
  await waitFor(() => expect(client.isFetching()).toBe(0));
  await act(() => new Promise((resolve) => setTimeout(resolve)));
  return view;
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const write = (text: string) => fireEvent.change(screen.getByRole('textbox'), { target: { value: text } });

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  send = vi.spyOn(api, 'apiSend');
  useConquestStore.setState({
    game: WITH_CARD,
    record: newStoryRecord({ playerName: 'Ana', home: '14', character: 'mayor' }, 'ticket'),
    selected: null,
  });
});

describe('when the AI is not there', () => {
  it.each([
    ['it is off', { available: false, entitled: false, leftToday: 0 }],
    ['the server does not answer', new api.ApiError(404, 'Not found')],
  ])('shows nothing if %s', async (_, status) => {
    const { container } = await mount(
      <>
        <OwnAnswer game={WITH_CARD} />
        <GuideBox game={CIVILIAN} />
      </>,
      status,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('shows no own answer without a card, or on one with fixed answers', async () => {
    const { container } = await mount(
      <>
        <OwnAnswer game={CIVILIAN} />
        <OwnAnswer game={withCard('robbery')} />
      </>,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe('the own answer', () => {
  it('sends the text, shows what came of it and only then plays it, out of the ranking', async () => {
    send.mockResolvedValue({ outcome: 'Comieron todos.', effect: { funds: -6, renown: 5 } });
    await mount(<OwnAnswer game={WITH_CARD} />);
    fireEvent.click(button('Otra cosa…'));
    expect(screen.getByText(/no entra en el ranking/)).toBeInTheDocument();
    expect(button('Hacer esto')).toBeDisabled();
    write('  Los invito a comer ');
    fireEvent.click(button('Hacer esto'));
    expect(await screen.findByText('Comieron todos.')).toBeInTheDocument();
    expect(send).toHaveBeenCalledWith(
      'ai/answer',
      expect.objectContaining({ cardId: CARD_ID, text: 'Los invito a comer', language: 'es' }),
    );
    expect(useConquestStore.getState().game).toBe(WITH_CARD);

    fireEvent.click(button('Seguir'));
    const { game, record } = useConquestStore.getState();
    expect(game!.world!.cards).toEqual([]);
    expect(game!.player.funds).toBe(84 + GOAL_REWARD.funds);
    expect(record).toBeNull();
    expect(loadConquestSave()).toMatchObject({ record: null });
  });

  it('sends with Enter and says it is thinking', async () => {
    send.mockReturnValue(new Promise(() => {}));
    await mount(<OwnAnswer game={WITH_CARD} />);
    fireEvent.click(button('Otra cosa…'));
    write('Negocio');
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });
    expect(await screen.findByText('La IA está pensando…')).toBeInTheDocument();
    expect(button('Hacer esto')).toBeDisabled();
  });

  it.each([
    [new api.ApiError(502, 'ai_bad_output'), /no pudo responder/],
    [new api.ApiError(429, 'Too many requests'), /Esperá un minuto/],
    [new api.ApiError(429, 'ai_out_of_calls'), /Mañana hay más/],
    [new TypeError('Failed to fetch'), /no pudo responder/],
  ])('keeps the text and explains %s', async (error, message) => {
    send.mockRejectedValue(error);
    await mount(<OwnAnswer game={WITH_CARD} />);
    fireEvent.click(button('Otra cosa…'));
    write('Negocio');
    fireEvent.click(button('Hacer esto'));
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveValue('Negocio');
  });

  it('cannot be sent once the day is spent', async () => {
    await mount(<OwnAnswer game={WITH_CARD} />, { ...READY, leftToday: 0 });
    fireEvent.click(button('Otra cosa…'));
    write('Negocio');
    expect(button('Hacer esto')).toBeDisabled();
    expect(screen.getByText(/Mañana hay más/)).toBeInTheDocument();
  });

  it('opens the shop for somebody without the full game', async () => {
    await mount(<OwnAnswer game={WITH_CARD} />, { ...READY, entitled: false, leftToday: 0 });
    fireEvent.click(button(/Responder con mis palabras/));
    expect(await screen.findByRole('dialog', { name: 'Desbloqueá todo el juego' })).toBeInTheDocument();
  });
});

describe('the guide', () => {
  it('recommends an action by the name on its button and remembers the goal of the game', async () => {
    send.mockResolvedValue({ action: 'join_party:ucr', reason: 'Sin partido no podés ser candidato.' });
    await mount(<GuideBox game={CIVILIAN} />);
    write('Quiero ser presidente');
    fireEvent.click(button('¿Qué hago ahora?'));
    expect(await screen.findByText('Te conviene: Afiliarte: UCR')).toBeInTheDocument();
    expect(screen.getByText('Sin partido no podés ser candidato.')).toBeInTheDocument();
    expect(send).toHaveBeenCalledWith(
      'ai/advice',
      expect.objectContaining({ actions: expect.arrayContaining(['join_party:ucr']) as string[] }),
    );
    expect(loadGoal(CIVILIAN.seed)).toBe('Quiero ser presidente');
  });

  it('asks for the card first', async () => {
    saveGoal(WITH_CARD.seed, 'Quiero plata: mucha');
    await mount(<GuideBox game={WITH_CARD} />);
    expect(screen.getByRole('textbox')).toHaveValue('Quiero plata: mucha');
    expect(button('¿Qué hago ahora?')).toBeDisabled();
    expect(screen.getByText(/Primero respondé la carta/)).toBeInTheDocument();
  });

  it('forgets the goal of another game', () => {
    saveGoal(1, 'Quiero plata');
    expect(loadGoal(2)).toBe('');
  });

  it('knows the name of every action it can offer', () => {
    const t = i18n.t.bind(i18n);
    const trades = ['worker', 'spy', 'business', 'doctor', 'police', 'union', 'criminal'] as const;
    const games = [
      CIVILIAN,
      PRESIDENT,
      ...trades.map((path) => ({ ...CIVILIAN, player: { ...CIVILIAN.player, path, rank: 2 } })),
    ];
    const offered = games.flatMap((game) => guideActions(game).map((id) => [id, actionName(t, game, id)]));
    expect(offered.some(([id]) => id!.startsWith('go:'))).toBe(true);
    expect(offered.filter(([, name]) => !name || /conquest\.|\{\{|undefined/.test(name))).toEqual([]);
  });
});
