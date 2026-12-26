import { describe, expect, it } from 'vitest';
import {
  TECHNOLOGIES,
  applyConquestAction,
  applyWorldAction,
  atomError,
  atomOf,
  capitalCell,
  conquestActionError,
  endConquestTurn,
  fortuneUpkeep,
  parseConquestSave,
  tiesWith,
  worldActionError,
} from '../../conquest/index.js';
import type { ConquestState, War } from '../../conquest/index.js';
import { MAX_BRINK, runStandoff } from '../../conquest/world/atom/brink.js';
import { runFallout } from '../../conquest/world/atom/fallout.js';
import { runProgramme } from '../../conquest/world/atom/programme.js';
import { eraseCity } from '../../conquest/world/atom/strike.js';
import { isWearyEnemy } from '../../conquest/world/diplomacy.js';
import { donorsWill } from '../../conquest/world/wealth.js';
import { isFirstTime } from '../../conquest/world/cards/index.js';
import { answered, civilianGame, presidentGame, rich, withAtom, withWorldPart } from './helpers.js';

const everyTech = { done: TECHNOLOGIES.map(({ id }) => id), current: null, progress: 0 };
const president = withWorldPart(rich(presidentGame()), { research: everyTech });
const outlaw = (funds = 60): ConquestState =>
  applyWorldAction(rich(civilianGame(), funds), { type: 'act', act: 'go_underground' });
const reload = (state: ConquestState) => parseConquestSave(JSON.parse(JSON.stringify(state)));
const enemy = (nation: string, score: number): War => ({ nation, score, since: 10 }) as War;

describe('money in the endless game', () => {
  it('gives less to whoever already has a fortune, and nothing changes outside it', () => {
    expect(donorsWill(rich(civilianGame(), 20))).toBe(1);
    expect(donorsWill(rich(civilianGame(), 300))).toBeLessThan(0.3);
    const { world: _world, ...classic } = rich(civilianGame(), 300);
    expect(donorsWill(classic)).toBe(1);
    expect(fortuneUpkeep(classic)).toBe(0);
  });

  it('makes a great fortune cost something each turn', () => {
    expect(fortuneUpkeep(rich(civilianGame(), 150))).toBe(0);
    expect(fortuneUpkeep(rich(civilianGame(), 400))).toBeGreaterThan(10);
  });
});

describe('hiding', () => {
  it('takes the candidate off the ballot', () => {
    const hidden = outlaw();
    expect(hidden.player.candidacy).toBeNull();
    expect(conquestActionError(hidden, { type: 'run_for_office' })).not.toBeNull();
  });

  it('is not a door that opens and closes every week', () => {
    const { outlaw: _outlaw, ...back } = outlaw().world!;
    const pardoned = { ...outlaw(), world: back } as ConquestState;
    const again = { type: 'act', act: 'go_underground' } as const;
    expect(worldActionError(pardoned, again)).toBe('not_ready');
    expect(worldActionError({ ...pardoned, turn: pardoned.turn + 8 }, again)).toBeNull();
  });
});

describe('quarrels between countries', () => {
  const threaten = { type: 'diplomacy', nation: 'uy', move: 'escalate' } as const;

  it('climb one rung a turn', () => {
    const once = applyWorldAction({ ...president, actionPoints: 3 }, threaten);
    expect(tiesWith(once, 'uy').tension).toBe(tiesWith(president, 'uy').tension + 1);
    expect(worldActionError(once, threaten)).toBe('not_ready');
    expect(worldActionError({ ...once, turn: once.turn + 1 }, threaten)).toBeNull();
  });

  it('end sooner with a small country than with a great power', () => {
    expect(isWearyEnemy(enemy('uy', 25), 12)).toBe(true);
    expect(isWearyEnemy(enemy('us', 25), 12)).toBe(false);
    expect(isWearyEnemy(enemy('us', 60), 12)).toBe(true);
  });
});

describe('the nuclear race', () => {
  it('says why the laboratory cannot be pushed', () => {
    const done = everyTech.done.filter((id) => id !== 'warhead_design');
    const stuck = withAtom(withWorldPart(president, { research: { ...everyTech, done } }), {
      progress: 50,
    });
    expect(atomError(stuck, 'push')).toBe('needs_tech');
  });

  it('is found out once, even when the player pushed the suspicion there', () => {
    const suspected = withAtom(president, { progress: 40, suspicion: 100, treaty: false });
    const found = runProgramme(suspected);
    expect(atomOf(found).isExposed).toBe(true);
    const later = runProgramme(found);
    expect(later.log.length).toBe(found.log.length);
  });

  it('gives a quarrel its whole last rung before anyone can fire', () => {
    const standoff = { nation: 'in', rival: 'pk', rung: MAX_BRINK - 1, since: 1 };
    const close = withAtom({ ...president, turn: 80 }, { standoff });
    const climbed = Array.from({ length: 60 }, (_, i) =>
      runStandoff({ ...close, rngStep: close.rngStep + i * 7 }),
    ).find((state) => atomOf(state).standoff?.rung === MAX_BRINK)!;
    expect(atomOf(climbed).standoff!.since).toBe(80);
  });

  it('does not let a clean day heal a dose that already kills', () => {
    const dying = withAtom(rich(civilianGame()), { dose: 100 });
    expect(runFallout(dying).player.status).toBe('dead');
  });

  it('moves the seat of the government when the capital is gone', () => {
    const erased = eraseCity(president, capitalCell('02'), 'cl');
    expect(reload(erased)).not.toBeNull();
    expect(reload(endConquestTurn(answered(erased)))).not.toBeNull();
  });

  it('meets the physicists only once', () => {
    expect(isFirstTime('atom_physicists')).toBe(true);
  });
});

describe('very long games', () => {
  const tired = (wear: number): ConquestState => ({
    ...civilianGame(),
    politics: { ...civilianGame().politics!, wear: { pj: wear } },
  });

  it('still open after a party has worn out completely', () => {
    expect(reload(tired(100))).not.toBeNull();
    expect(reload(tired(180))).not.toBeNull();
  });

  it('keep the same presidency after the calendar of the classic game ends', () => {
    const { game, ...term } = president.presidency!;
    const late = answered({ ...president, presidency: { ...term, game: { ...game, turn: 60 } } });
    expect(endConquestTurn(late).presidency?.game.turn).toBe(61);
  });

  it('raise money for a candidate without a fortune as before', () => {
    const poor = rich(civilianGame(), 10);
    expect(applyConquestAction(poor, { type: 'fundraise' }).player.funds).toBeGreaterThan(10);
  });
});
