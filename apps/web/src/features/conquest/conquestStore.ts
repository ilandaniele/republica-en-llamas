import { create } from 'zustand';
import {
  applyStoryMove,
  createConquestGame,
  newConquestRecord,
  newStoryRecord,
  recordConquestMove,
  recordStoryMove,
} from '@republica/game-engine';
import type {
  ChapterId,
  ConquestAction,
  ConquestOptions,
  ConquestSave,
  ConquestState,
  StoryMove,
  TodaysWorld,
  WorldAction,
} from '@republica/game-engine';
import { browserStorage } from '../../lib/browserStorage.js';
import { STORY_SAVE } from '../../lib/savedStory.js';
import { trackGameStarted } from '../../lib/analytics.js';
import { featBetween, hasFinishedCampaign } from './campaign/feats.js';
import type { Feat } from './campaign/feats.js';
import { awardMedal } from './campaign/medals.js';
import { markLocalChange } from './cloud/syncMark.js';
import { useGuideStore } from './guide/guideStore.js';
import { isSidePanelLayout } from './layout.js';
import type { Outcome } from './outcome.js';
import { readSave } from './readSave.js';
import { changeTroopOrder, startTroopOrder } from './orders/troopOrder.js';
import type { TroopOrderControls } from './orders/troopOrder.js';
import type { TroopOrder } from '../../components/country-map/orders/mapOrders.js';
import { useWorldStore } from './world/worldStore.js';
import { clearEmblem } from './politics/emblem/emblemStore.js';

export const CONQUEST_SAVE_KEY = STORY_SAVE;

export function loadConquestSave(): ConquestSave | null {
  try {
    return readSave(JSON.parse(browserStorage.getItem(CONQUEST_SAVE_KEY) ?? 'null'));
  } catch {
    return null;
  }
}

/** Answers whether this browser holds the game as it is now. */
function persist(save: ConquestSave | null): boolean {
  if (save) return browserStorage.setItem(CONQUEST_SAVE_KEY, JSON.stringify(save));
  browserStorage.removeItem(CONQUEST_SAVE_KEY);
  return true;
}

const NO_SAVE = { game: null, record: null };

/** A server-issued seed: the only games the ranking accepts. */
export interface ConquestTicket {
  id: string;
  seed: number;
  /** The real news the server will judge the game with. */
  today: TodaysWorld | null;
}

type GameRecord = ConquestSave['record'];

/** Only a game with a ticket can rank, so an endless one without it keeps no log. */
function newRecord(options: ConquestOptions, ticket: ConquestTicket | null): GameRecord {
  if (!options.world) return newConquestRecord(options, ticket?.id);
  return ticket && newStoryRecord(options, ticket.id);
}

function recordMove(record: GameRecord, move: StoryMove): GameRecord {
  return record && 'story' in record
    ? recordStoryMove(record, move)
    : recordConquestMove(record, move as ConquestAction);
}

interface ConquestStore extends TroopOrderControls {
  game: ConquestState | null;
  /** The moves played so far; null in games that cannot rank. */
  record: GameRecord;
  /** False when the browser could not store the last move. */
  isStored: boolean;
  selected: string | null;
  order: TroopOrder | null;
  /** What the last order changed; a new turn wipes it. */
  outcome: Outcome | null;
  /** The game as the last turn left it, to tell which way each figure goes; lost with the page. */
  lastTurn: ConquestState | null;
  /** Goals just met, waiting to be told. */
  feat: Feat | null;
  /** Chapters closed that the player has not celebrated yet. */
  closedChapters: readonly ChapterId[];
  celebrated: () => void;
  /** The goals were told: they do not come up again. */
  toldFeat: () => void;
  start: (options: ConquestOptions, ticket?: ConquestTicket | null) => void;
  act: (action: ConquestAction) => void;
  /** Gives an order of the living world. */
  command: (action: WorldAction) => void;
  endTurn: () => void;
  select: (id: string | null) => void;
  abandon: () => void;
  /** Replaces the game with one that is already in the cloud. */
  load: (save: ConquestSave) => void;
  /** Takes the game another tab of this browser left stored. */
  followStored: () => void;
  /** Drops the game from this browser only. */
  clear: () => void;
}

/** What belongs to the game being left, and not to the next one. */
function forgetGame() {
  useConquestStore.setState({ outcome: null, lastTurn: null, feat: null, closedChapters: [] });
  useGuideStore.setState({ step: null, from: null });
  useWorldStore.getState().reset();
}

export const useConquestStore = create<ConquestStore>((set, get) => {
  const update = (save: ConquestSave | null) => {
    const isStored = persist(save);
    markLocalChange();
    set({ ...(save ?? NO_SAVE), isStored, order: null });
  };
  const show = (save: ConquestSave | null) => {
    if (save?.game.seed !== get().game?.seed) forgetGame();
    set({ ...(save ?? NO_SAVE), selected: null, order: null });
  };
  const tellCampaign = (before: ConquestState, after: ConquestState) => {
    const feat = featBetween(before, after);
    if (!feat) return;
    if (feat.closed) {
      set({ feat: null, closedChapters: [...get().closedChapters, feat.closed] });
      if (hasFinishedCampaign(after)) awardMedal(after);
    } else set({ feat: { ...feat, goals: [...(get().feat?.goals ?? []), ...feat.goals] } });
  };
  const play = (move: StoryMove) => {
    const { game, record } = get();
    if (!game) return;
    const next = applyStoryMove(game, move);
    if (next === game) return;
    update({ game: next, record: recordMove(record, move) });
    const take = (get().outcome?.take ?? 0) + 1;
    if (move.type === 'end_turn') set({ outcome: null, lastTurn: game });
    else set({ outcome: { before: game, after: next, take } });
    tellCampaign(game, next);
  };
  return {
    ...(loadConquestSave() ?? NO_SAVE),
    isStored: true,
    selected: null,
    order: null,
    outcome: null,
    lastTurn: null,
    feat: null,
    closedChapters: [],
    celebrated: () => set({ closedChapters: get().closedChapters.slice(1) }),
    toldFeat: () => set({ feat: null }),
    start: (options, ticket = null) => {
      trackGameStarted({
        difficulty: options.warMode ? 'war' : 'peace',
        president: options.character ?? options.scenarioId ?? 'none',
        mode: 'conquest',
      });
      const seed = ticket?.seed ?? Math.floor(Date.now() % 2147483647);
      const game = createConquestGame(seed, options);
      update({ game, record: newRecord(options, ticket) });
      clearEmblem();
      forgetGame();
      set({ selected: isSidePanelLayout() && !game.world ? game.player.home : null });
    },
    act: play,
    command: play,
    endTurn: () => play({ type: 'end_turn' }),
    select: (selected) => {
      if (selected) useWorldStore.getState().pick(null);
      set({ selected, order: null });
    },
    startOrder: (from, unit) => {
      const { game } = get();
      const order = game && startTroopOrder(game, from, unit);
      if (order) set({ selected: from, order });
    },
    updateOrder: (change) => {
      const { game, order } = get();
      if (game && order) set({ order: changeTroopOrder(game, order, change) });
    },
    giveOrder: (to) => {
      const { order, act } = get();
      if (!order) return;
      act({ type: 'move_troops', to, ...order });
      set({ selected: isSidePanelLayout() ? to : null });
    },
    cancelOrder: () => set({ order: null }),
    abandon: () => {
      clearEmblem();
      forgetGame();
      update(null);
      set({ selected: null });
    },
    load: (save) => {
      if (save.game.seed !== get().game?.seed) clearEmblem();
      set({ isStored: persist(save) });
      show(save);
    },
    followStored: () => show(loadConquestSave()),
    clear: () => {
      clearEmblem();
      persist(null);
      show(null);
    },
  };
});
