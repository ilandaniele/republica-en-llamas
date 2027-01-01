import { describe, expect, it } from 'vitest';
import {
  applyConquestMove,
  newConquestRecord,
  newStoryRecord,
  createConquestGame,
  recordConquestMove,
} from '@republica/game-engine';
import type { ConquestMove, ConquestRecord, ConquestSave } from '@republica/game-engine';
import type { CloudSave } from '../cloudApi.js';
import { decideSync } from '../conflict.js';

const OPTIONS = { playerName: 'Ana', home: '14' };
const END: ConquestMove = { type: 'end_turn' };
const DONOR: ConquestMove = { type: 'resolve_event', choice: 1 };
const FUNDS: ConquestMove = { type: 'fundraise' };
const SEEN = 'seen';

function played(moves: ConquestMove[], seed = 1): ConquestSave {
  let save: ConquestSave = {
    game: createConquestGame(seed, OPTIONS),
    record: newConquestRecord(OPTIONS),
  };
  for (const move of moves)
    save = {
      game: applyConquestMove(save.game, move),
      record: recordConquestMove(save.record as ConquestRecord, move),
    };
  return save;
}

const withoutRecord = (save: ConquestSave): ConquestSave => ({ ...save, record: null });
const cloudOf = (save: ConquestSave, revision = 'new'): CloudSave => ({ save, revision, updatedAt: '' });
const clean = { revision: SEEN, dirty: false };
const dirty = { revision: SEEN, dirty: true };

const early = played([END]);
const late = played([END, DONOR, FUNDS, END]);
const otherBranch = played([FUNDS, END]);

describe('decideSync', () => {
  it('uploads a game the account does not have, once it was played here', () => {
    expect(decideSync(early, null, { revision: null, dirty: true })).toBe('push');
    expect(decideSync(early, null, clean)).toBe('none');
    expect(decideSync(null, null, dirty)).toBe('none');
  });

  it('brings the account game to an empty browser, unless it was abandoned here', () => {
    expect(decideSync(null, cloudOf(late), clean)).toBe('pull');
    expect(decideSync(null, cloudOf(late), dirty)).toBe('pull');
    expect(decideSync(null, cloudOf(late, SEEN), dirty)).toBe('delete');
  });

  it('trusts this browser while nobody else wrote', () => {
    expect(decideSync(otherBranch, cloudOf(late, SEEN), dirty)).toBe('push');
  });

  it('follows whichever copy went further along the same game', () => {
    expect(decideSync(early, cloudOf(late), clean)).toBe('pull');
    expect(decideSync(early, cloudOf(late), dirty)).toBe('pull');
    expect(decideSync(late, cloudOf(early), dirty)).toBe('push');
    expect(decideSync(late, cloudOf(late), dirty)).toBe('in_sync');
    expect(decideSync(late, cloudOf(late, SEEN), clean)).toBe('in_sync');
    expect(decideSync(late, cloudOf(late, SEEN), dirty)).toBe('push');
  });

  it('never sends an old copy over the newer one this browser already knows of', () => {
    expect(decideSync(early, cloudOf(late, SEEN), clean)).toBe('pull');
    expect(decideSync(withoutRecord(early), cloudOf(withoutRecord(late), SEEN), clean)).toBe('pull');
    expect(decideSync(late, cloudOf(early, SEEN), clean)).toBe('push');
  });

  it('asks when the games split or are different, however far each one got', () => {
    expect(decideSync(otherBranch, cloudOf(late), dirty)).toBe('ask');
    expect(decideSync(late, cloudOf(otherBranch), clean)).toBe('ask');
    expect(decideSync(late, cloudOf(played([END], 2)), clean)).toBe('ask');
  });

  it('without recorded moves only follows the cloud when this copy was not touched', () => {
    const [old, newer] = [withoutRecord(early), withoutRecord(late)];
    expect(decideSync(old, cloudOf(newer), clean)).toBe('pull');
    expect(decideSync(old, cloudOf(newer), dirty)).toBe('ask');
    expect(decideSync(newer, cloudOf(old), clean)).toBe('ask');
    expect(decideSync(newer, cloudOf(JSON.parse(JSON.stringify(newer)) as ConquestSave), dirty)).toBe(
      'in_sync',
    );
  });

  it('goes by the game once its log is full and stops telling its turns apart', () => {
    const options = { ...OPTIONS, character: 'mayor', world: true };
    const record = { ...newStoryRecord(options, 'ticket'), full: true as const };
    const game = createConquestGame(1, options);
    const now: ConquestSave = { game, record };
    const next: ConquestSave = { game: { ...game, turn: game.turn + 1 }, record };
    expect(decideSync(now, cloudOf(now), clean)).toBe('in_sync');
    expect(decideSync(next, cloudOf(now, SEEN), dirty)).toBe('push');
    expect(decideSync(now, cloudOf(next), clean)).toBe('pull');
  });
});
