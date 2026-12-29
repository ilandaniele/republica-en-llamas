import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  CONQUEST_CHARACTERS,
  MAX_STORY_LOG,
  SITUATION_IDS,
  STORY_RULES,
  newStoryRecord,
  parseConquestSave,
  parseStorySetup,
  recordStoryMove,
  replayStory,
  storyGroup,
  unpackStoryLog,
} from '../../conquest/index.js';
import type { PackedMove, StoryRecord } from '../../conquest/index.js';
import { freshGame, playStory } from './storyPlay.js';

const CAST = ['governor', 'general', 'outlaw', 'family', 'milei'];
const PLAYED = [
  ...CAST.map((character, index) => playStory(index + 1, { character, warMode: index % 2 === 1 })),
  playStory(9, { startAs: 'president', scenarioId: 'convertibilidad', home: '02' }),
  playStory(10, { character: 'neighbour', scenarioId: 'libertad_avanza_2023', home: '90' }),
  ...SITUATION_IDS.map((situation, index) => playStory(index + 11, { character: 'teacher', situation })),
];
/**
 * How the games above end. When this changes, the rules changed: raise STORY_RULES and paste the new value,
 * so that games begun under the old rules are left out of the ranking instead of being refused.
 */
const RULES_FINGERPRINT = { rules: 10, digest: 'ea2c50c3521938e5' };

const throughStorage = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const EMPTY = newStoryRecord({ playerName: 'Vera', home: '14', character: 'mayor' }, 'ticket');

describe('the log of an endless game', () => {
  it('plays every game again to the same end, whatever the player is called', () => {
    for (const { seed, record, end } of PLAYED) {
      const { setup, moves } = throughStorage(record);
      const { game } = replayStory(seed, setup, unpackStoryLog(moves)!);
      const { player, provinces, world, score, turn, rngStep } = game;
      expect({ provinces, world, score, turn, rngStep }).toEqual({
        provinces: end.provinces,
        world: end.world,
        score: end.score,
        turn: end.turn,
        rngStep: end.rngStep,
      });
      expect(player.status).toBe(end.player.status);
    }
  });

  it('never takes points away, so a shorter log cannot rank higher', () => {
    for (const { scores } of PLAYED) expect(scores).toEqual([...scores].sort((a, b) => a - b));
  });

  it('comes back from a save as it was, and is dropped when the rules are others', () => {
    const { record, end } = PLAYED[0]!;
    const save = throughStorage({ game: { ...end, isOver: true }, record });
    expect(parseConquestSave(save)?.record).toEqual(record);
    const outdated = { ...save, record: { ...record, rules: STORY_RULES + 1 } };
    expect(parseConquestSave(outdated)).toMatchObject({ record: null });
  });

  it('takes a few bytes per move', () => {
    for (const { record } of PLAYED)
      expect(JSON.stringify(record.moves).length / record.moves.length).toBeLessThan(18);
  });

  it('closes when it is full and keeps what it had', () => {
    const march: PackedMove = ['x'.repeat(MAX_STORY_LOG - 20)];
    const almost: StoryRecord = { ...EMPTY, moves: [march] };
    const closed = recordStoryMove(almost, { type: 'move_troops', from: '14', to: '82', amount: 12 })!;
    expect(closed).toEqual({ ...almost, full: true });
    expect(recordStoryMove(closed, { type: 'end_turn' })).toBe(closed);
  });

  it('stops on a move the rules would refuse', () => {
    const { seed, record } = PLAYED[0]!;
    const moves = unpackStoryLog(record.moves)!;
    expect(() => replayStory(seed, record.setup, [{ type: 'walk', to: 0 }, ...moves])).toThrow('move 0');
    expect(() => replayStory(seed + 1, record.setup, moves)).toThrow('Illegal conquest move');
  });

  it.each([
    [[99]],
    [['length']],
    [['1']],
    [[-1]],
    [[null]],
    [[]],
    [null],
    ['end_turn'],
    [{ type: '__proto__' }],
    [{ type: 'walk', to: -1 }],
    [{ type: 'walk', to: '5' }],
    [{ type: 'act', act: 'toString' }],
    [{ type: 'march_unit', unit: 1.5, to: 4 }],
    [{ type: 'raise_unit', unit: 'infantry', province: '99' }],
    [{ type: 'send_bill', bill: 'nope' }],
    [{ type: 'send_bill', bill: 'official_faith', faith: 'pastafarian' }],
    [{ type: 'diplomacy', nation: 'constructor', move: 'visit' }],
  ])('refuses %j', (move) => {
    expect(unpackStoryLog([move])).toBeNull();
  });

  it('refuses a log longer than the limit', () => {
    expect(unpackStoryLog(Array.from({ length: MAX_STORY_LOG / 2 }, () => [0]))).toBeNull();
  });
});

describe('the start of an endless game', () => {
  const setup = { home: '14', warMode: false, character: 'mayor', scenarioId: null, situation: null };

  it('reads the ones the game offers', () => {
    expect(parseStorySetup({ ...setup, score: 9 })).toEqual(setup);
    expect(parseStorySetup({ ...setup, scenarioId: 'convertibilidad' })).not.toBeNull();
    expect(parseStorySetup({ ...setup, character: null, scenarioId: 'convertibilidad' })).not.toBeNull();
    for (const { id } of CONQUEST_CHARACTERS)
      expect(parseStorySetup({ ...setup, character: id })).not.toBeNull();
  });

  it('reads what today was going through, and takes the ones of before as ordinary', () => {
    for (const situation of SITUATION_IDS)
      expect(parseStorySetup({ ...setup, situation })).toEqual({ ...setup, situation });
    const { situation: _situation, ...old } = setup;
    expect(parseStorySetup(old)).toEqual(setup);
  });

  it.each([
    null,
    { ...setup, situation: 'nope' },
    { ...setup, situation: 'default', scenarioId: 'convertibilidad' },
    { ...setup, home: '99' },
    { ...setup, warMode: 1 },
    { ...setup, character: 'nobody' },
    { ...setup, character: null },
    { ...setup, scenarioId: 'nope' },
    { ...setup, character: 'milei', scenarioId: 'convertibilidad' },
  ])('refuses %j', (value) => {
    expect(parseStorySetup(value)).toBeNull();
  });

  it('puts each cast in its own table', () => {
    const group = (character: string | null) => storyGroup({ ...setup, character });
    expect([group('doctor'), group('mayor'), group('milei'), group(null)]).toEqual([
      'civilian',
      'figure',
      'president',
      'president',
    ]);
  });

  it('has a version that names these exact rules', () => {
    const ends = PLAYED.map((story) => [
      freshGame(story).rngStep,
      story.record.moves.length,
      story.end.score,
    ]);
    const states = PLAYED.map(({ end }) => [end.turn, end.rngStep, end.player, end.provinces, end.world]);
    const digest = createHash('sha256')
      .update(JSON.stringify([ends, states]))
      .digest('hex')
      .slice(0, 16);
    expect({ rules: STORY_RULES, digest }).toEqual(RULES_FINGERPRINT);
  });
});
