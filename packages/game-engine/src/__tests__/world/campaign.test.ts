import { describe, expect, it } from 'vitest';
import {
  CAMPAIGNS,
  CHAPTERS,
  CHAPTER_POINTS,
  CHAPTER_REWARD,
  CONQUEST_CHARACTERS,
  GOAL_REWARD,
  applyStoryMove,
  campaignGoals,
  campaignProgress,
  createConquestGame,
  currentChapter,
  parseConquestSave,
} from '../../conquest/index.js';
import type { CampaignProgress, ConquestPlayer, ConquestState } from '../../conquest/index.js';
import { followCampaign } from '../../conquest/world/campaign/index.js';
import { CONQUEST_CAMPAIGN_EN, CONQUEST_CAMPAIGN_ES } from '../../i18n/conquestCampaign.js';
import { answered, civilianGame } from './helpers.js';

const starring = (character: string): ConquestState => civilianGame(3, { character });
const having = (state: ConquestState, own: Partial<ConquestPlayer>): ConquestState => ({
  ...state,
  player: { ...state.player, ...own },
});
const at = (state: ConquestState, campaign: CampaignProgress): ConquestState => ({
  ...state,
  world: { ...state.world!, campaign },
});
const reload = (state: ConquestState) => parseConquestSave(JSON.parse(JSON.stringify(state)));
const metGoals = (state: ConquestState) =>
  campaignGoals(state)
    .filter(({ isMet }) => isMet)
    .map(({ id }) => id);

describe('the campaign of each character', () => {
  it('suits who they are', () => {
    const ids = ['neighbour', 'family', 'kingpin', 'mayor', 'general', 'tycoon', 'milei'];
    expect(ids.map((id) => campaignProgress(starring(id)).id)).toEqual([
      'people',
      'household',
      'underworld',
      'office',
      'uniform',
      'fortune',
      'government',
    ]);
    const era = createConquestGame(1, {
      playerName: '',
      home: '02',
      world: true,
      startAs: 'president',
      scenarioId: 'convertibilidad',
    });
    expect(campaignProgress(era).id).toBe('government');
  });

  it.each(CONQUEST_CHARACTERS.map(({ id }) => id))('leaves %s something to do in the first chapter', (id) => {
    expect(campaignGoals(starring(id)).some(({ isMet }) => !isMet)).toBe(true);
  });

  it('does not exist in a classic game', () => {
    const classic = createConquestGame(1, { playerName: 'Vera', home: '14' });
    expect(followCampaign(classic)).toBe(classic);
  });
});

describe('meeting goals', () => {
  const start = answered(starring('neighbour'));

  it('marks a goal once, with its reward, and keeps it when the money is gone', () => {
    const rich = followCampaign(having(start, { funds: 50 }));
    expect(metGoals(rich)).toEqual(['funds']);
    expect(rich.player.funds).toBe(50 + GOAL_REWARD.funds);
    expect(followCampaign(rich)).toBe(rich);
    expect(metGoals(having(rich, { funds: 0 }))).toEqual(['funds']);
  });

  it('closes the chapter with a prize, points and news, and opens the next one', () => {
    const almost = at(having(start, { renown: 12, funds: 10 }), {
      id: 'people',
      chapter: 0,
      met: ['trip', 'funds'],
    });
    const closed = followCampaign(almost);
    expect(currentChapter(closed)).toBe('known_face');
    expect(closed.world!.campaign).toEqual({ id: 'people', chapter: 1, met: [] });
    expect(closed.score).toBe(almost.score + CHAPTER_POINTS);
    expect(closed.player.renown).toBe(12 + CHAPTER_REWARD.renown);
    expect(closed.player.funds).toBe(10 + GOAL_REWARD.funds + CHAPTER_REWARD.funds);
    expect(closed.log.at(-1)).toMatchObject({ news: 'chapter_done', chapter: 'first_steps' });
  });

  it('is followed by every move, and not by one that is refused', () => {
    const ready = having(start, { funds: 90 });
    expect(metGoals(applyStoryMove(ready, { type: 'hire_security' }))).toContain('funds');
    expect(applyStoryMove(ready, { type: 'found_group', kind: 'cartel', name: 'Nadie' })).toBe(ready);
  });

  it('lets the story go on after the last chapter', () => {
    const done = at(start, { id: 'people', chapter: CAMPAIGNS.people.length, met: [] });
    expect(currentChapter(done)).toBeNull();
    expect(followCampaign(done)).toBe(done);
    expect(applyStoryMove(done, { type: 'end_turn' })).toMatchObject({ isOver: false, turn: done.turn + 1 });
  });
});

describe('a campaign in a save', () => {
  const start = starring('neighbour');

  it('comes back as it was, and older saves begin with the first chapter', () => {
    const saved = at(start, { id: 'people', chapter: 1, met: ['party'] });
    expect(reload(saved)!.game.world!.campaign).toEqual(saved.world!.campaign);
    expect(campaignProgress(reload(start)!.game)).toEqual({ id: 'people', chapter: 0, met: [] });
  });

  it.each([
    { id: 'nobody', chapter: 0, met: [] },
    { id: 'people', chapter: 9, met: [] },
    { id: 'people', chapter: 0, met: ['zones'] },
    { id: 'people', chapter: 0, met: ['trip', 'trip'] },
    { id: 'people', chapter: 0, met: ['trip', 'funds', 'renown'] },
  ])('is refused when it makes no sense: %o', (campaign) => {
    expect(reload(at(start, campaign as CampaignProgress))).toBeNull();
  });
});

describe('the texts of a campaign', () => {
  const chapters = Object.keys(CHAPTERS);
  const goals = Object.values(CHAPTERS).flatMap(({ goals: asked }) => Object.entries(asked));

  it.each([
    ['Spanish', CONQUEST_CAMPAIGN_ES],
    ['English', CONQUEST_CAMPAIGN_EN],
  ])('name every campaign, chapter and goal in %s', (_language, texts) => {
    const keys = [
      ...Object.keys(CAMPAIGNS).map((id) => `name.${id}`),
      ...chapters.flatMap((id) => [`chapter.${id}`, `story.${id}`]),
      ...goals.flatMap(([id, target]) => [`hint.${id}`, `goal.${id === 'office' ? `office_${target}` : id}`]),
    ];
    expect(keys.filter((key) => !texts[`conquest.saga.${key}`])).toEqual([]);
  });

  it('use every chapter in some campaign', () => {
    expect(new Set(Object.values(CAMPAIGNS).flat())).toEqual(new Set(chapters));
  });
});
