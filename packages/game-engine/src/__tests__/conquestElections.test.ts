import { describe, expect, it } from 'vitest';
import {
  AI_PARTIES,
  CONQUEST_PARTIES,
  GOVERNMENT_PROGRAMS,
  MAX_MOMENTUM,
  applyConquestAction,
  canChooseEventOption,
  conquestActionError,
  createConquestGame,
  currentGovernment,
  electionPoll,
  endConquestTurn,
  isVotingTurn,
  mustVote,
  nationalEconomy,
  presidentialContenders,
  projectElection,
  startResistance,
  triggerConquestEvent,
  turnsUntilElection,
  voteWeight,
  withPoliticsDefaults,
} from '../index.js';
import { countryStress } from '../conquest/economy.js';
import type {
  ConquestAction,
  ConquestPartyId,
  ConquestPlayer,
  ConquestPolitics,
  ConquestProvince,
  ConquestState,
} from '../index.js';

const HOME = '06';

const newGame = (seed = 7, home = HOME) => createConquestGame(seed, { playerName: 'Rocío', home });

function withPlayer(state: ConquestState, player: Partial<ConquestPlayer>): ConquestState {
  return { ...state, player: { ...state.player, ...player } };
}

function withPolitics(state: ConquestState, politics: Partial<ConquestPolitics>): ConquestState {
  return { ...state, politics: { ...state.politics!, ...politics } };
}

/** Every province votes the same: `strong` leads with 70 and the rest share what is left. */
function landslide(state: ConquestState, strong: ConquestPartyId): ConquestState {
  const support = Object.fromEntries(
    CONQUEST_PARTIES.map((party) => [party, party === strong ? 70 : 5]),
  ) as ConquestProvince['support'];
  const provinces = Object.fromEntries(
    Object.entries(state.provinces).map(([id, p]) => [id, { ...p, support }]),
  );
  return { ...state, provinces };
}

const votingTurn = (state: ConquestState): ConquestState => ({ ...state, turn: state.electionEvery - 1 });

function answer(state: ConquestState): ConquestState {
  if (!state.pendingEvent) return state;
  return applyConquestAction(state, {
    type: 'resolve_event',
    choice: canChooseEventOption(state, 1) ? 1 : 0,
  });
}

function vote(state: ConquestState, ballot: ConquestPartyId | 'blank'): ConquestState {
  return applyConquestAction(state, { type: 'cast_vote', ballot });
}

describe('presidential elections with AI candidates', () => {
  it('opens with someone in government and a named candidate per party', () => {
    const game = newGame();
    const { candidates } = game.politics!;
    expect(Object.keys(candidates).sort()).toEqual([...AI_PARTIES].sort());
    expect(new Set(Object.values(candidates)).size).toBe(AI_PARTIES.length);
    const government = currentGovernment(game)!;
    expect(government.isPlayer).toBe(false);
    expect(government.name).toBe(candidates[game.politics!.government!.party]);
  });

  it('opens a scenario as a civilian under its historical president, with fictional candidates', () => {
    const game = createConquestGame(3, { playerName: 'A', home: '14', scenarioId: 'convertibilidad' });
    expect(currentGovernment(game)).toMatchObject({ name: 'Carlos Menem', party: 'pj' });
    expect(Object.values(game.politics!.candidates)).not.toContain('Carlos Menem');
  });

  it('always elects somebody when the player does not run, and logs it', () => {
    for (let seed = 1; seed <= 25; seed++) {
      let game = newGame(seed);
      for (let turn = 0; turn < 12; turn++) game = endConquestTurn(answer(game));
      const wins = game.log.filter((entry) => entry.kind === 'presidential');
      expect(wins.map((entry) => entry.turn)).toEqual([4, 8, 12]);
      expect(currentGovernment(game)).toMatchObject({ party: wins.at(-1)!.party, name: wins.at(-1)!.name });
    }
  });

  it('keeps the winner as the candidate next time and renews the losers', () => {
    const before = votingTurn(landslide(newGame(), 'ucr'));
    const after = endConquestTurn(before);
    expect(after.politics!.government).toMatchObject({ party: 'ucr' });
    expect(after.politics!.candidates.ucr).toBe(before.politics!.candidates.ucr);
    expect(after.politics!.candidates.pj).not.toBe(before.politics!.candidates.pj);
  });

  it('seats the rival who beats the player, and nobody else when the player wins', () => {
    const runner = (strong: ConquestPartyId) =>
      withPlayer(votingTurn(landslide(newGame(), strong)), {
        party: 'pj',
        office: 'gobernador',
        candidacy: 'presidente',
        renown: 100,
      });
    const lost = endConquestTurn(runner('ucr'));
    expect(currentGovernment(lost)).toMatchObject({ party: 'ucr', isPlayer: false });
    const won = endConquestTurn(runner('pj'));
    expect(currentGovernment(won)).toEqual({ party: 'pj', name: 'Rocío', isPlayer: true });
    expect(won.politics!.government).toBeNull();
    expect(won.log.some((entry) => entry.kind === 'presidential')).toBe(false);
  });

  it('seats an interim president when the player falls mid-term', () => {
    const president = withPolitics(
      withPlayer({ ...newGame(), warMode: true }, { party: 'pj', office: 'presidente' }),
      { government: null },
    );
    expect(currentGovernment(president)!.isPlayer).toBe(true);
    const fallen = startResistance(president);
    expect(currentGovernment(fallen)!.isPlayer).toBe(false);
    const next = endConquestTurn(fallen);
    expect(next.log.some((entry) => entry.kind === 'interim')).toBe(true);
    expect(currentGovernment(next)!.party).not.toBe('pj');
  });

  it('survives an election with no province left to vote', () => {
    const game = votingTurn(newGame());
    const provinces = Object.fromEntries(
      Object.entries(game.provinces).map(([id, p]) => [id, { ...p, force: 'rebels' as const }]),
    );
    expect(currentGovernment(endConquestTurn({ ...game, provinces }))!.name).toBeTruthy();
  });

  it('moves the country with the programme of whoever governs', () => {
    const under = (party: 'libertarios' | 'pj') => {
      const game = newGame();
      const governed = withPolitics(game, { government: { party, name: 'X' } });
      return nationalEconomy(endConquestTurn(governed))!.inflation;
    };
    const gap = GOVERNMENT_PROGRAMS.pj.inflation! - GOVERNMENT_PROGRAMS.libertarios.inflation!;
    expect(under('pj') - under('libertarios')).toBeCloseTo(gap, 0);
  });

  it('gives each election its own seeded mood, for the player too', () => {
    const mood = (seed: number, turn: number) =>
      projectElection(
        withPlayer({ ...landslide(newGame(), 'pj'), seed, turn }, { party: 'pj', renown: 100 }),
        'presidente',
      ).share;
    expect(mood(1, 2)).toBe(mood(1, 3));
    expect(mood(1, 2)).not.toBe(mood(1, 6));
    expect(mood(1, 2)).not.toBe(mood(2, 2));
  });

  it('judges a government by the economy it received', () => {
    const inherited = 40;
    const share = (inflation: number, party: 'pj' | 'ucr' = 'pj') => {
      const game = votingTurn(newGame());
      const economy = { ...game.economy!, inflation };
      const governed = withPolitics({ ...game, economy }, { government: { party, name: 'X' }, inherited });
      return presidentialContenders(governed).find((entry) => entry.party === 'pj')!.share;
    };
    expect(share(60)).toBeGreaterThan(share(110));
    expect(share(110)).toBeGreaterThan(share(150));
    expect(share(150)).toBe(share(200));
    expect(share(60, 'ucr')).toBe(share(150, 'ucr'));
  });

  it('starts each term from the economy of election day', () => {
    const next = endConquestTurn(withPolitics(votingTurn(newGame()), { inherited: 90 }));
    expect(next.politics!.inherited).toBe(countryStress(next));
  });

  it('tires voters of a party that keeps governing', () => {
    const share = (state: ConquestState) =>
      presidentialContenders(state).find(({ party }) => party === 'pj')!.share;
    const under = (party: 'pj' | 'ucr') =>
      withPolitics(votingTurn(newGame()), { government: { party, name: 'X' } });
    expect(share(under('pj'))).toBeLessThan(share(under('ucr')));
    const after = endConquestTurn(under('pj'));
    expect(after.politics!.wear).toEqual({ pj: 4 });
    const rested = withPolitics(after, { government: { party: 'ucr', name: 'X' } });
    expect(share(rested)).toBeLessThan(share(withPolitics(rested, { wear: {} })));
  });
});

describe('voting', () => {
  it('counts the turns to the one whose close holds the elections', () => {
    const at = (turn: number) => turnsUntilElection({ turn, electionEvery: 4 });
    expect([1, 2, 3, 4, 7].map(at)).toEqual([2, 1, 0, 3, 0]);
  });

  it('opens the polls once, on the last turn before the count, without using an action', () => {
    expect(conquestActionError(newGame(), { type: 'cast_vote', ballot: 'pj' })).toBe('no_vote');
    const game = votingTurn(newGame());
    expect(isVotingTurn(game)).toBe(true);
    const voted = vote({ ...game, actionPoints: 0 }, 'pj');
    expect(voted.politics!.vote).toBe('pj');
    expect(mustVote(voted)).toBe(false);
    expect(conquestActionError(voted, { type: 'cast_vote', ballot: 'ucr' })).toBe('already_voted');
    expect(conquestActionError(game, { type: 'cast_vote', ballot: 'player' })).toBe('bad_ballot');
  });

  it('lets an office holder vote and lists the player on their own ballot', () => {
    const candidate = withPlayer(votingTurn(newGame()), {
      party: 'pj',
      office: 'gobernador',
      candidacy: 'presidente',
      renown: 90,
    });
    expect(presidentialContenders(candidate).find((entry) => entry.isPlayer)?.name).toBe('Rocío');
    const before = projectElection(candidate, 'presidente').share;
    expect(projectElection(vote(candidate, 'pj'), 'presidente').share).toBeGreaterThan(before);
  });

  it('weighs more with renown and a big home province, and never much', () => {
    const base = withPlayer(newGame(), { party: 'pj' });
    const famous = withPlayer(base, { renown: 100 });
    const remote = withPlayer(famous, { home: '94' });
    expect(voteWeight(famous)).toBeGreaterThan(voteWeight(base));
    expect(voteWeight(famous)).toBeGreaterThan(voteWeight(remote));
    expect(voteWeight(landslide(famous, 'pj'))).toBeLessThan(5);
  });

  it('does not decide a landslide', () => {
    const game = withPlayer(votingTurn(landslide(newGame(), 'ucr')), { renown: 100 });
    expect(endConquestTurn(vote(game, 'izquierda')).politics!.government!.party).toBe('ucr');
  });

  const cardAfter = (state: ConquestState, ballot: ConquestPartyId | 'blank') => {
    const counted = endConquestTurn(vote(votingTurn(state), ballot));
    return endConquestTurn(answer(counted)).pendingEvent!.cardId;
  };

  it('brings a later card that depends on the choice', () => {
    const game = landslide(newGame(), 'ucr');
    expect(cardAfter(game, 'ucr')).toBe('vote_winner');
    expect(cardAfter(game, 'pj')).toBe('vote_loser');
    expect(cardAfter(game, 'blank')).toBe('vote_blank');
    expect(cardAfter(withPlayer(game, { party: 'pj' }), 'ucr')).toBe('vote_leaked');
  });

  it('may be skipped, leaving nothing behind', () => {
    const counted = endConquestTurn(votingTurn(newGame()));
    expect(counted.politics).toMatchObject({ vote: null, followUp: null, momentum: 0 });
  });
});

describe('campaign', () => {
  const candidate = (turn = 2) =>
    withPlayer({ ...newGame(), turn }, { party: 'pj', candidacy: 'concejal', funds: 100, renown: 50 });

  it('only opens in the two turns before an election', () => {
    expect(conquestActionError(candidate(1), { type: 'buy_ads' })).toBe('no_campaign');
    expect(conquestActionError(candidate(2), { type: 'buy_ads' })).toBeNull();
    expect(conquestActionError(candidate(3), { type: 'rally', province: HOME })).toBeNull();
    expect(conquestActionError(candidate(4), { type: 'buy_ads' })).toBe('no_campaign');
  });

  it('needs a race, a reachable square and money', () => {
    const rally: ConquestAction = { type: 'rally', province: '94' };
    expect(conquestActionError(candidate(), rally)).toBe('out_of_reach');
    expect(conquestActionError(withPlayer(candidate(), { funds: 3 }), { type: 'buy_ads' })).toBe(
      'needs_funds',
    );
    const founder = withPlayer(candidate(), { party: 'player', candidacy: null });
    expect(conquestActionError(founder, { type: 'buy_ads' })).toBe('no_race');
    expect(conquestActionError(withPlayer(founder, { party: null }), rally)).toBe('needs_party');
  });

  it('turns ads and rallies into points on election day, up to a limit', () => {
    const start = candidate();
    const advertised = applyConquestAction(start, { type: 'buy_ads' });
    expect(advertised.actionPoints).toBe(1);
    expect(projectElection(advertised, 'concejal').share).toBeCloseTo(
      projectElection(start, 'concejal').share + 4,
      5,
    );
    const rallied = applyConquestAction(advertised, { type: 'rally', province: HOME });
    expect(rallied.politics!.momentum).toBeGreaterThan(advertised.politics!.momentum);
    expect(rallied.provinces[HOME]!.support.pj).toBeGreaterThan(start.provinces[HOME]!.support.pj);
    const more = applyConquestAction({ ...rallied, actionPoints: 2 }, { type: 'buy_ads' });
    expect(more.politics!.momentum).toBeLessThanOrEqual(MAX_MOMENTUM);
  });

  it('polls with a seeded error that stays put during the turn', () => {
    const game = candidate();
    expect(electionPoll(game)).toEqual(electionPoll(game));
    expect(electionPoll({ ...game, turn: 3 })).not.toEqual(electionPoll(game));
    const real = new Map(presidentialContenders(game).map(({ party, share }) => [party, share]));
    const { contenders, undecided } = electionPoll(game);
    for (const { party, share } of contenders) expect(Math.abs(share - real.get(party)!)).toBeLessThan(4);
    expect(contenders.reduce((sum, { share }) => sum + share, undecided)).toBeGreaterThanOrEqual(100);
    expect(game.rngStep).toBe(candidate().rngStep);
  });

  it('calls candidates to a debate on the voting turn', () => {
    const next = endConquestTurn(candidate());
    expect(next.turn).toBe(3);
    expect(next.pendingEvent!.cardId).toMatch(/^debate_/);
    const steady = applyConquestAction(next, { type: 'resolve_event', choice: 1 });
    expect(steady.politics!.momentum).toBe(1);
  });

  it('makes attacking in a debate a real gamble', () => {
    const outcomes = Array.from({ length: 40 }, (_, seed) => {
      const debating = triggerConquestEvent({ ...candidate(3), seed }, 'debate_economy');
      return applyConquestAction(debating, { type: 'resolve_event', choice: 0 }).politics!.momentum;
    });
    expect(new Set(outcomes)).toEqual(new Set([3, -3]));
  });
});

describe('political state in saves and online', () => {
  it('fills in politics for a save from before it existed and keeps what a save has', () => {
    const { politics, ...old } = newGame();
    expect(withPoliticsDefaults(old).politics).toEqual(politics);
    const partial = { ...newGame(), politics: { momentum: 3 } as ConquestPolitics };
    expect(withPoliticsDefaults(partial).politics).toMatchObject({ momentum: 3, line: 'moderate' });
    const mid = { ...old, turn: 21 };
    expect(currentGovernment(endConquestTurn(withPoliticsDefaults(mid)))).not.toBeNull();
  });

  it('stays off when the state has no politics', () => {
    const { politics: _off, ...bare } = votingTurn(withPlayer(newGame(), { party: 'pj', funds: 100 }));
    const actions: ConquestAction[] = [
      { type: 'cast_vote', ballot: 'pj' },
      { type: 'rally', province: HOME },
      { type: 'buy_ads' },
      { type: 'set_line', line: 'popular' },
      { type: 'call_internal' },
      { type: 'break_alliance', party: 'ucr' },
      { type: 'nominate_governor', province: '14' },
    ];
    for (const action of actions) expect(conquestActionError(bare, action), action.type).not.toBeNull();
    const next = endConquestTurn(bare);
    expect(currentGovernment(next)).toBeNull();
    expect(next.politics).toBeUndefined();
  });

  it('replays the same actions to the same politics', () => {
    const play = () => {
      let game = applyConquestAction(newGame(11), { type: 'join_party', party: 'pj' });
      for (let turn = 0; turn < 16; turn++) {
        game = answer(game);
        for (const action of [
          { type: 'run_for_office' },
          { type: 'buy_ads' },
          { type: 'rally', province: HOME },
          { type: 'militate', province: HOME },
          { type: 'cast_vote', ballot: 'pj' },
        ] as ConquestAction[])
          game = applyConquestAction(game, action);
        game = endConquestTurn(game);
      }
      return game;
    };
    expect(JSON.parse(JSON.stringify(play()))).toEqual(play());
  });
});
