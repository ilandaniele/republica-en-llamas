import { describe, expect, it } from 'vitest';
import {
  CAREER_STAGE,
  RENOWN_REQUIRED,
  SECTION_COST,
  applyConquestAction,
  chairsSection,
  conquestActionError,
  createConquestGame,
  endConquestTurn,
  newConquestRecord,
  openOffices,
  parseConquestMoves,
  parseConquestSave,
  projectElection,
  sectionChance,
} from '../index.js';
import type { ConquestOffice, ConquestPlayer, ConquestState } from '../index.js';
import { seedRange } from '../conquest/simulation.js';

const HOME = '14';
const SETUP = { playerName: 'Ana', home: HOME };
const INTERNAL = { type: 'call_internal' } as const;
const run = (office?: ConquestOffice) => ({ type: 'run_for_office', ...(office && { office }) }) as const;

const withPlayer = (state: ConquestState, player: Partial<ConquestPlayer>): ConquestState => ({
  ...state,
  player: { ...state.player, ...player },
});
const member = (player: Partial<ConquestPlayer> = {}, seed = 7): ConquestState =>
  withPlayer(createConquestGame(seed, SETUP), { party: 'pj', renown: 100, funds: 100, ...player });
const chair = (state: ConquestState, chairs = true): ConquestState => ({
  ...state,
  politics: { ...state.politics!, section: { party: 'pj', chairs, readyAt: 1 } },
});

describe('the local section of the party', () => {
  const votes = seedRange(40, 1).map((seed) => applyConquestAction(member({ renown: 10 }, seed), INTERNAL));
  const won = votes.find(chairsSection)!;
  const lost = votes.find((state) => !chairsSection(state))!;

  it('comes before the lists of an established party', () => {
    expect(conquestActionError(member(), run())).toBe('needs_section');
    expect(conquestActionError(chair(member()), run())).toBeNull();
  });

  it('is not asked of founders nor of whoever already held an office', () => {
    const joined = createConquestGame(7, SETUP);
    const founder = applyConquestAction(joined, { type: 'found_party', name: 'Sur', color: '#14b8a6' });
    expect(conquestActionError(withPlayer(founder, { renown: 50 }), run())).toBeNull();
    expect(conquestActionError(member({ reached: 'concejal' }), run())).toBeNull();
  });

  it('is won in a vote of the members that costs money and leaves its mark', () => {
    expect(won.player.funds).toBe(100 - SECTION_COST);
    expect(won.player.renown).toBeGreaterThan(10);
    expect(won.log.at(-1)).toMatchObject({ kind: 'section', won: true });
    expect(conquestActionError({ ...won, actionPoints: 2 }, INTERNAL)).toBe('chairs_section');
  });

  it('can be tried again some turns after losing it', () => {
    const waiting = { ...lost, actionPoints: 2 };
    expect(lost.log.at(-1)).toMatchObject({ kind: 'section', won: false });
    expect(conquestActionError(waiting, INTERNAL)).toBe('section_cooldown');
    expect(conquestActionError({ ...waiting, turn: lost.turn + 2 }, INTERNAL)).toBeNull();
  });

  it('is easier for a known name and brings more of the party vote', () => {
    expect(sectionChance(member())).toBeGreaterThan(sectionChance(member({ renown: 0 })));
    const unknown = member({ renown: 10 });
    const share = (state: ConquestState) => projectElection(state, 'gobernador').share;
    expect(share(chair(unknown))).toBeGreaterThan(share(unknown));
  });

  it('stays behind with the party, even if the player comes back', () => {
    const left = applyConquestAction({ ...won, actionPoints: 2 }, { type: 'leave_party' });
    expect(chairsSection(left)).toBe(false);
    expect(chairsSection(withPlayer(left, { party: 'pj' }))).toBe(false);
    expect(chairsSection(withPlayer(won, { party: 'ucr' }))).toBe(false);
  });

  it('survives a save, and a broken one is refused', () => {
    const save = (game: ConquestState) =>
      parseConquestSave(JSON.parse(JSON.stringify({ game, record: newConquestRecord(SETUP) })));
    expect(save(won)?.game.politics!.section).toEqual(won.politics!.section);
    const section = { party: 'nobody', chairs: true, readyAt: 1 } as never;
    expect(save({ ...won, politics: { ...won.politics!, section } })).toBeNull();
  });
});

describe('choosing what to run for', () => {
  const offices = (player: Partial<ConquestPlayer>) => openOffices(member(player).player);

  it('opens one step at a time, and Congress and the presidency together', () => {
    expect(offices({})).toEqual(['concejal']);
    expect(offices({ office: 'concejal' })).toEqual(['intendente']);
    expect(offices({ office: 'intendente' })).toEqual(['concejal', 'gobernador']);
    expect(offices({ office: 'gobernador' })).toEqual([
      'concejal',
      'intendente',
      'diputado',
      'senador',
      'presidente',
    ]);
    expect(offices({ office: 'presidente' })).toEqual([]);
  });

  it('lets a senator move to any other office, and back', () => {
    for (const office of ['diputado', 'gobernador', 'intendente', 'presidente'] as const) {
      const moved = applyConquestAction(member({ office: 'senador' }), run(office));
      expect(moved.player.candidacy).toBe(office);
    }
    expect(conquestActionError(member({ office: 'senador' }), run('senador'))).toBe('office_closed');
  });

  it('refuses to skip steps or to run for nothing', () => {
    expect(conquestActionError(chair(member()), run('gobernador'))).toBe('office_closed');
    expect(conquestActionError(member({ office: 'intendente' }), run('senador'))).toBe('office_closed');
    expect(conquestActionError(member({ office: 'gobernador' }), run('civilian'))).toBe('office_closed');
  });

  it('asks for the fame of the office chosen', () => {
    const governor = member({ office: 'gobernador', renown: RENOWN_REQUIRED.diputado });
    expect(conquestActionError(governor, run('diputado'))).toBeNull();
    expect(conquestActionError(governor, run('senador'))).toBe('needs_renown');
  });

  it('remembers how far the player got after losing the seat', () => {
    const governor = { ...member({ office: 'gobernador' }), pendingEvent: null };
    const out = withPlayer(endConquestTurn(governor), { office: 'civilian' });
    expect(out.player.reached).toBe('gobernador');
    expect(openOffices(out.player)).toContain('senador');
    expect(CAREER_STAGE[out.player.reached!]).toBe(3);
  });

  it('is recorded with the office, and only with a real one', () => {
    const move = run('senador');
    expect(parseConquestMoves([move, run()])).toEqual([move, run()]);
    expect(parseConquestMoves([{ type: 'run_for_office', office: 'king' }])).toBeNull();
  });
});

describe('saves from before the Senate had its own elections', () => {
  it('turn a deputy who sat in the Senate into a senator', () => {
    const story = createConquestGame(7, { ...SETUP, world: true });
    const sitting = withPlayer(
      { ...story, world: { ...story.world!, chamber: 'senado' } },
      { party: 'pj', office: 'diputado' },
    );
    const loaded = parseConquestSave(JSON.parse(JSON.stringify(sitting)))!.game;
    expect(loaded.player.office).toBe('senador');
  });
});
