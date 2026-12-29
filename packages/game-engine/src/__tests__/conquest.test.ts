import { describe, expect, it } from 'vitest';
import {
  ASSASSINATION_THRESHOLD,
  CAPITAL,
  CONQUEST_ADJACENCY,
  CONQUEST_PARTIES,
  CONQUEST_PROVINCE_IDS,
  applyConquestAction,
  civilWarStrongholds,
  WAR_COUNTDOWN,
  commandedProvinces,
  conquestActionError,
  createConquestGame,
  createRng,
  crisisStage,
  endConquestTurn,
  inCrisis,
  projectElection,
  resolveBattle,
  startResistance,
  triggerConquestEvent,
  turnPoints,
  turnsUntilWar,
} from '../index.js';
import type { ConquestAction, ConquestPlayer, ConquestProvince, ConquestState } from '../index.js';

const HOME = '50';

function newGame(overrides: { warMode?: boolean; seed?: number; home?: string } = {}): ConquestState {
  return createConquestGame(overrides.seed ?? 7, {
    playerName: 'Rocío',
    home: overrides.home ?? HOME,
    warMode: overrides.warMode ?? false,
  });
}

function withPlayer(state: ConquestState, player: Partial<ConquestPlayer>): ConquestState {
  return { ...state, player: { ...state.player, ...player } };
}

/** Replaces province fields; a new troop count comes as one plain force, soldiers or rebels. */
function withProvince(state: ConquestState, id: string, province: Partial<ConquestProvince>): ConquestState {
  const next = { ...state.provinces[id]!, ...province };
  const { troops } = next;
  const rising = next.force === 'rebels' || next.force === 'resistance';
  const plain = { army: rising ? 0 : troops, rebels: rising ? troops : 0, police: 0, gendarmerie: 0 };
  const units = province.troops === undefined ? next.units! : plain;
  return { ...state, provinces: { ...state.provinces, [id]: { ...next, units } } };
}

function dominantSupport(party: 'pj' | 'player') {
  return Object.fromEntries(
    CONQUEST_PARTIES.map((p) => [p, p === party ? 70 : 6]),
  ) as ConquestProvince['support'];
}

/** Ends turns, answering every event with the free option, until the turn number is reached. */
function playUntil(state: ConquestState, turn: number): ConquestState {
  let next = state;
  while (!next.isOver && next.turn < turn) {
    if (next.pendingEvent) next = applyConquestAction(next, { type: 'resolve_event', choice: 1 });
    next = endConquestTurn(next);
  }
  return next.pendingEvent ? applyConquestAction(next, { type: 'resolve_event', choice: 1 }) : next;
}

describe('conquest setup', () => {
  it('creates the 24 jurisdictions with shares that add up to 100', () => {
    const state = newGame();
    expect(Object.keys(state.provinces)).toHaveLength(24);
    for (const province of Object.values(state.provinces)) {
      const total = CONQUEST_PARTIES.reduce((sum, party) => sum + province.support[party], 0);
      expect(total).toBeGreaterThan(99.5);
      expect(total).toBeLessThan(100.5);
      expect(province.support.player).toBe(0);
      expect(province.force).toBe('state');
    }
    expect(state.player).toMatchObject({ office: 'civilian', party: null, status: 'active', home: HOME });
  });

  it('derives a symmetric adjacency where every province has a neighbour', () => {
    expect(Object.keys(CONQUEST_ADJACENCY).sort()).toEqual([...CONQUEST_PROVINCE_IDS].sort());
    for (const [id, neighbours] of Object.entries(CONQUEST_ADJACENCY)) {
      expect(neighbours.length).toBeGreaterThan(0);
      for (const neighbour of neighbours) expect(CONQUEST_ADJACENCY[neighbour]).toContain(id);
    }
    expect(CONQUEST_ADJACENCY[CAPITAL]).toEqual(['06']);
    expect(CONQUEST_ADJACENCY['14']).toEqual(expect.arrayContaining(['06', '82', '74']));
  });

  it('is deterministic for a seed', () => {
    expect(newGame({ seed: 3 })).toEqual(newGame({ seed: 3 }));
    expect(newGame({ seed: 3 }).provinces).not.toEqual(newGame({ seed: 4 }).provinces);
  });

  it('rejects an unknown home province', () => {
    expect(() => createConquestGame(1, { playerName: 'X', home: '99' })).toThrow();
  });
});

describe('conquest career', () => {
  it('starts as a civilian who must join or found a party before militating', () => {
    const state = newGame();
    expect(conquestActionError(state, { type: 'militate', province: HOME })).toBe('needs_party');
    const joined = applyConquestAction(state, { type: 'join_party', party: 'ucr' });
    expect(joined.player.party).toBe('ucr');
    expect(joined.actionPoints).toBe(1);
    expect(conquestActionError(joined, { type: 'join_party', party: 'pj' })).toBe('has_party');
    const militated = applyConquestAction(joined, { type: 'militate', province: HOME });
    expect(militated.provinces[HOME]!.support.ucr).toBeGreaterThan(joined.provinces[HOME]!.support.ucr);
    expect(militated.actionPoints).toBe(0);
    expect(conquestActionError(militated, { type: 'fundraise' })).toBe('no_action_points');
  });

  it('founds an own party with a name, a colour and a cost', () => {
    const state = newGame();
    const action: ConquestAction = { type: 'found_party', name: '  Frente Andino ', color: '#14b8a6' };
    const founded = applyConquestAction(state, action);
    expect(founded.playerParty).toEqual({ name: 'Frente Andino', color: '#14b8a6' });
    expect(founded.player.party).toBe('player');
    expect(founded.player.funds).toBe(state.player.funds - 30);
    expect(founded.provinces[HOME]!.support.player).toBeGreaterThan(0);
    expect(conquestActionError(state, { ...action, name: ' ' })).toBe('bad_name');
    expect(conquestActionError(state, { ...action, color: '#000000' })).toBe('bad_party');
    expect(conquestActionError(withPlayer(state, { funds: 10 }), action)).toBe('needs_funds');
  });

  it('limits local politics to the home province and its neighbours', () => {
    const state = withPlayer(newGame(), { party: 'pj' });
    expect(conquestActionError(state, { type: 'militate', province: '74' })).toBeNull();
    expect(conquestActionError(state, { type: 'militate', province: '90' })).toBe('out_of_reach');
    const president = withPlayer(state, { office: 'presidente' });
    expect(conquestActionError(president, { type: 'militate', province: '90' })).toBeNull();
  });

  it('requires renown for each step of the ladder', () => {
    const state = withPlayer(newGame(), { party: 'pj', renown: 4, reached: 'concejal' });
    expect(conquestActionError(state, { type: 'run_for_office' })).toBe('needs_renown');
    const known = applyConquestAction(withPlayer(state, { renown: 5 }), { type: 'run_for_office' });
    expect(known.player.candidacy).toBe('concejal');
    expect(conquestActionError(known, { type: 'run_for_office' })).toBe('already_candidate');
    const president = withPlayer(state, { office: 'presidente', renown: 100 });
    expect(conquestActionError(president, { type: 'run_for_office' })).toBe('top_office');
  });

  it('climbs from concejal to presidente through seeded elections', () => {
    let state = withProvince(withPlayer(newGame(), { party: 'player' }), HOME, {
      support: dominantSupport('player'),
    });
    for (const support of Object.values(state.provinces)) {
      state = withProvince(state, support.id, { support: dominantSupport('player') });
    }
    const ladder: string[] = [];
    for (let election = 1; election <= 4; election++) {
      state = withPlayer(state, { renown: 100, candidacy: null });
      state = applyConquestAction(state, { type: 'run_for_office' });
      state = playUntil(state, election * state.electionEvery);
      ladder.push(state.player.office);
    }
    expect(ladder).toEqual(['concejal', 'intendente', 'gobernador', 'presidente']);
    expect(state.provinces[HOME]!.governor).toBe('player');
  });

  it('drops to civilian after losing a bid for a higher office', () => {
    const hopeless = withProvince(
      withPlayer(newGame(), { party: 'player', office: 'intendente', candidacy: 'diputado', renown: 40 }),
      HOME,
      { support: dominantSupport('pj') },
    );
    const after = playUntil(hopeless, hopeless.electionEvery);
    expect(after.player.office).toBe('civilian');
    expect(after.log.find((entry) => entry.kind === 'election')).toMatchObject({
      won: false,
      office: 'diputado',
    });
  });

  it('projects an established party vote only as far as the player is known', () => {
    const state = withProvince(withPlayer(newGame(), { party: 'pj', renown: 10 }), HOME, {
      support: dominantSupport('pj'),
    });
    const unknown = projectElection(state, 'gobernador');
    const famous = projectElection(withPlayer(state, { renown: 100 }), 'gobernador');
    expect(famous.share).toBeGreaterThan(unknown.share);
    expect(famous.share).toBe(70);
  });
});

describe('conquest scoring', () => {
  it('scores only while holding office, with a bonus for an own party', () => {
    const state = newGame();
    expect(turnPoints(state)).toBe(0);
    expect(turnPoints(withPlayer(state, { office: 'gobernador', party: 'pj' }))).toBe(5);
    expect(turnPoints(withPlayer(state, { office: 'gobernador', party: 'player' }))).toBe(7);
    expect(turnPoints(withPlayer(state, { office: 'presidente', status: 'resistance' }))).toBe(0);
  });

  it('stops scoring once the player loses power', () => {
    const governor = withProvince(
      withPlayer(newGame(), { party: 'pj', office: 'gobernador', renown: 100 }),
      HOME,
      {
        support: dominantSupport('pj'),
      },
    );
    const second = endConquestTurn(governor);
    expect(second.score).toBe(5);
    const ousted = withPlayer({ ...second, pendingEvent: null }, { office: 'civilian' });
    expect(endConquestTurn(ousted).score).toBe(5);
  });

  it('ends the game at the turn limit', () => {
    const finished = playUntil(createConquestGame(2, { playerName: 'A', home: '06', turnLimit: 6 }), 99);
    expect(finished.isOver).toBe(true);
    expect(finished.player.status).toBe('finished');
    expect(finished.turn).toBe(6);
    expect(endConquestTurn(finished)).toBe(finished);
  });
});

describe('conquest events', () => {
  it('blocks actions until the drawn event is answered', () => {
    const state = endConquestTurn(newGame());
    expect(state.pendingEvent).not.toBeNull();
    expect(conquestActionError(state, { type: 'fundraise' })).toBe('event_pending');
    expect(endConquestTurn(state)).toBe(state);
    const answered = applyConquestAction(state, { type: 'resolve_event', choice: 1 });
    expect(answered.pendingEvent).toBeNull();
    expect(answered.actionPoints).toBe(2);
  });

  it('disables a costly answer when funds are short', () => {
    const broke = triggerConquestEvent(withPlayer(newGame(), { funds: 0 }), 'scandal');
    expect(conquestActionError(broke, { type: 'resolve_event', choice: 0 })).toBe('no_event');
    expect(conquestActionError(broke, { type: 'resolve_event', choice: 1 })).toBeNull();
  });

  it('never kills the player at or above the security threshold', () => {
    for (let seed = 0; seed < 60; seed++) {
      const safe = withPlayer(newGame({ seed }), { security: ASSASSINATION_THRESHOLD, office: 'presidente' });
      const attacked = triggerConquestEvent(safe, 'threat');
      expect(attacked.player.status).toBe('active');
      expect(attacked.pendingEvent?.outcome).toBe('survived');
      expect(attacked.player.security).toBe(ASSASSINATION_THRESHOLD - 10);
    }
  });

  it('can kill an unprotected player and end the game', () => {
    const outcomes = Array.from({ length: 30 }, (_, seed) =>
      triggerConquestEvent(withPlayer(newGame({ seed }), { security: 0 }), 'threat'),
    );
    const killed = outcomes.filter((state) => state.player.status === 'dead');
    expect(killed.length).toBeGreaterThan(0);
    expect(killed.length).toBeLessThan(outcomes.length);
    expect(killed[0]!.isOver).toBe(true);
    expect(killed[0]!.pendingEvent?.outcome).toBe('killed');
  });

  it('hires security for funds', () => {
    const state = withPlayer(newGame(), { security: 10, funds: 25 });
    const guarded = applyConquestAction(state, { type: 'hire_security' });
    expect(guarded.player).toMatchObject({ security: 35, funds: 5 });
    expect(conquestActionError(guarded, { type: 'hire_security' })).toBe('needs_funds');
  });
});

describe('conquest war mode', () => {
  const president = () => withPlayer(newGame({ warMode: true }), { party: 'pj', office: 'presidente' });

  it('keeps troop actions off without war or command', () => {
    const peaceful = withPlayer(newGame(), { party: 'pj', office: 'presidente' });
    expect(conquestActionError(peaceful, { type: 'develop_supplies' })).toBe('war_disabled');
    expect(conquestActionError(newGame(), { type: 'train_troops', province: HOME })).toBe('not_commanded');
    const civilian = newGame({ warMode: true });
    expect(commandedProvinces(civilian)).toEqual([]);
    const governor = withPlayer(civilian, { party: 'pj', office: 'gobernador' });
    expect(commandedProvinces(governor)).toEqual([HOME]);
    expect(commandedProvinces(president())).toHaveLength(24);
  });

  it('trains troops and develops supplies', () => {
    const state = president();
    const trained = applyConquestAction(state, { type: 'train_troops', province: HOME });
    expect(trained.provinces[HOME]!.troops).toBe(state.provinces[HOME]!.troops + 3);
    const supplied = applyConquestAction(trained, { type: 'develop_supplies' });
    expect(supplied.player.supplies).toBe(20);
    expect(supplied.provinces['06']!.unrest).toBeLessThanOrEqual(state.provinces['06']!.unrest);
  });

  it('moves troops only to adjacent provinces and keeps a garrison', () => {
    const state = withProvince(president(), HOME, { troops: 6 });
    expect(conquestActionError(state, { type: 'move_troops', from: HOME, to: '06', amount: 2 })).toBe(
      'not_adjacent',
    );
    expect(conquestActionError(state, { type: 'move_troops', from: HOME, to: '70', amount: 6 })).toBe(
      'bad_amount',
    );
    const moved = applyConquestAction(state, { type: 'move_troops', from: HOME, to: '70', amount: 5 });
    expect(moved.provinces[HOME]!.troops).toBe(1);
    expect(moved.provinces['70']!.troops).toBe(state.provinces['70']!.troops + 5);
  });

  it('resolves battles deterministically, ties going to the defender', () => {
    const run = () => resolveBattle(createRng(99), { troops: 6, modifier: 1 }, { troops: 4, modifier: 1 });
    expect(run()).toEqual(run());
    const tie = resolveBattle(() => 0.5, { troops: 3, modifier: 0 }, { troops: 3, modifier: 0 });
    expect(tie.attackerLeft).toBe(0);
    expect(tie.defenderLeft).toBe(3);
    expect(tie.attackerWon).toBe(false);
    const rout = resolveBattle(() => 0.99, { troops: 3, modifier: 5 }, { troops: 2, modifier: 0 });
    expect(rout.attackerWon).toBe(true);
    expect(rout.attackerLeft).toBe(3);
  });

  it('captures a rebel province after winning the battle', () => {
    let state = withProvince(president(), HOME, { troops: 12 });
    state = withProvince(state, '70', { force: 'rebels', troops: 1 });
    state = withPlayer(state, { supplies: 100 });
    const attacked = applyConquestAction(state, { type: 'move_troops', from: HOME, to: '70', amount: 11 });
    expect(attacked.provinces['70']!.force).toBe('state');
    expect(attacked.player.supplies).toBe(95);
    expect(attacked.log.at(-1)).toMatchObject({ kind: 'battle', from: HOME, to: '70', won: true });
  });

  it('lets rebels strike their weakest neighbour at the end of the turn', () => {
    let state = withProvince(president(), '70', { force: 'rebels', troops: 10, unrest: 80 });
    for (const id of state.provinces['70']!.adjacent) state = withProvince(state, id, { troops: 1 });
    const next = endConquestTurn(state);
    expect(next.log.some((entry) => entry.kind === 'battle' && entry.attacker === 'rebels')).toBe(true);
  });
});

describe('conquest command by office', () => {
  const official = (office: ConquestPlayer['office']) =>
    withProvince(withPlayer(newGame({ warMode: true }), { party: 'pj', office }), HOME, { troops: 8 });

  it('lets a local official move a few troops from home, more as the office grows', () => {
    expect(commandedProvinces(official('civilian'))).toEqual([]);
    expect(commandedProvinces(official('concejal'))).toEqual([HOME]);
    const move = (amount: number) => ({ type: 'move_troops', from: HOME, to: '70', amount }) as const;
    expect(conquestActionError(official('concejal'), move(1))).toBeNull();
    expect(conquestActionError(official('concejal'), move(2))).toBe('bad_amount');
    expect(conquestActionError(official('diputado'), move(3))).toBeNull();
    expect(conquestActionError(official('diputado'), move(4))).toBe('bad_amount');
    expect(conquestActionError(official('gobernador'), move(7))).toBeNull();
  });
});

describe('conquest civil war', () => {
  const rebelLeader = () => {
    let state = withPlayer(newGame({ warMode: true }), { party: 'pj', office: 'diputado' });
    for (const id of ['70', HOME]) state = withProvince(state, id, { governor: 'pj' });
    return withProvince(state, CAPITAL, { governor: 'pj' });
  };

  it('needs a party that governs some province outside the capital', () => {
    const civilian = newGame({ warMode: true });
    expect(conquestActionError(civilian, { type: 'civil_war' })).toBe('needs_party');
    let orphan = withPlayer(civilian, { party: 'izquierda' });
    for (const p of Object.values(orphan.provinces)) {
      if (p.governor === 'izquierda') orphan = withProvince(orphan, p.id, { governor: 'ucr' });
    }
    expect(conquestActionError(orphan, { type: 'civil_war' })).toBe('no_stronghold');
    expect(
      conquestActionError(withPlayer(rebelLeader(), { office: 'presidente' }), { type: 'civil_war' }),
    ).toBe('top_office');
  });

  it('splits the country: the party provinces rise and the player leads them', () => {
    const state = rebelLeader();
    const strongholds = civilWarStrongholds(state);
    expect(strongholds).not.toContain(CAPITAL);
    const war = applyConquestAction(state, { type: 'civil_war' });
    expect(war.player.status).toBe('resistance');
    for (const id of strongholds) expect(war.provinces[id]!.force).toBe('resistance');
    expect(war.provinces[CAPITAL]!.force).toBe('state');
    expect(commandedProvinces(war).sort()).toEqual([...strongholds].sort());
    expect(war.log.at(-1)).toMatchObject({ kind: 'civil_war' });
  });

  it('has the loyal army strike back and crowns the player on taking the capital', () => {
    let war = applyConquestAction(rebelLeader(), { type: 'civil_war' });
    const loyal = Object.values(war.provinces).find(
      (p) => p.force === 'state' && p.adjacent.some((id) => war.provinces[id]!.force === 'resistance'),
    )!;
    war = withProvince(war, loyal.id, { troops: 12 });
    for (const id of loyal.adjacent)
      if (war.provinces[id]!.force === 'resistance') war = withProvince(war, id, { troops: 1 });
    const next = endConquestTurn(war);
    expect(next.log.some((entry) => entry.kind === 'battle' && entry.attacker === 'state')).toBe(true);

    const neighbour = war.provinces[CAPITAL]!.adjacent[0]!;
    let assault = withProvince(war, neighbour, { force: 'resistance', troops: 30 });
    assault = withProvince(assault, CAPITAL, { troops: 1 });
    assault = withPlayer(assault, { supplies: 100 });
    const won = applyConquestAction(assault, {
      type: 'move_troops',
      from: neighbour,
      to: CAPITAL,
      amount: 29,
    });
    expect(won.provinces[CAPITAL]!.force).toBe('state');
    expect(won.player).toMatchObject({ status: 'active', office: 'presidente' });
  });
});

describe('conquest resistance', () => {
  const resisting = () =>
    startResistance(withPlayer(newGame({ warMode: true }), { party: 'pj', office: 'presidente' }));

  it('turns a toppled president into the resistance at home', () => {
    const state = resisting();
    expect(state.player).toMatchObject({ status: 'resistance', office: 'civilian' });
    expect(state.provinces[HOME]!.force).toBe('resistance');
    expect(state.provinces['06']!.force).toBe('rebels');
    expect(commandedProvinces(state)).toEqual([HOME]);
    expect(conquestActionError(state, { type: 'run_for_office' })).toBe('not_active');
    expect(turnPoints(state)).toBe(0);
  });

  it('loses power when rebels take the capital, through the coup card', () => {
    const president = withProvince(
      withPlayer(newGame({ warMode: true }), { party: 'pj', office: 'presidente' }),
      CAPITAL,
      { unrest: 90 },
    );
    const coup = triggerConquestEvent(president, 'coup');
    expect(coup.pendingEvent?.outcome).toBe('uprising');
    expect(coup.player.status).toBe('resistance');
  });

  it('restores the presidency when the capital is retaken', () => {
    let state = withProvince(resisting(), '06', { force: 'resistance', troops: 20 });
    state = withProvince(state, CAPITAL, { troops: 1 });
    state = withPlayer(state, { supplies: 100 });
    const retaken = applyConquestAction(state, { type: 'move_troops', from: '06', to: CAPITAL, amount: 19 });
    expect(retaken.player).toMatchObject({ status: 'active', office: 'presidente' });
    expect(Object.values(retaken.provinces).every((p) => p.force === 'state')).toBe(true);
    expect(retaken.log.at(-1)).toMatchObject({ kind: 'restored' });
  });

  it('is eliminated after losing every province', () => {
    const state = withProvince(resisting(), HOME, { force: 'rebels' });
    const ended = endConquestTurn(state);
    expect(ended.player.status).toBe('eliminated');
    expect(ended.isOver).toBe(true);
  });
});

describe('conquest determinism', () => {
  it('replays the same actions to the same game', () => {
    const play = () => {
      let state = createConquestGame(11, { playerName: 'B', home: '14', warMode: true });
      const plan: ConquestAction[] = [
        { type: 'join_party', party: 'libertarios' },
        { type: 'militate', province: '14' },
        { type: 'fundraise' },
        { type: 'run_for_office' },
      ];
      for (let turn = 0; turn < 20; turn++) {
        if (state.pendingEvent)
          state = applyConquestAction(state, { type: 'resolve_event', choice: (turn % 2) as 0 | 1 });
        for (const action of plan) state = applyConquestAction(state, action);
        state = endConquestTurn(state);
      }
      return state;
    };
    const first = play();
    expect(first.turn).toBe(21);
    expect(JSON.parse(JSON.stringify(first))).toEqual(play());
  });
});

describe('war breaking out', () => {
  function withUnrest(game: ConquestState, ids: string[], unrest: number): ConquestState {
    const provinces = { ...game.provinces };
    for (const id of ids) provinces[id] = { ...provinces[id]!, unrest, baseUnrest: unrest };
    return { ...game, provinces };
  }

  it('starts at peace and stays at peace while the country holds together', () => {
    let game = newGame();
    for (let turn = 0; turn < 6; turn++) game = endConquestTurn({ ...game, pendingEvent: null });
    expect(game.warMode).toBe(false);
    expect(game.log.some((entry) => entry.kind === 'war_outbreak')).toBe(false);
  });

  function pass(game: ConquestState, turns: number): ConquestState {
    let next = game;
    for (let turn = 0; turn < turns; turn++) next = endConquestTurn({ ...next, pendingEvent: null });
    return next;
  }
  const burning = CONQUEST_PROVINCE_IDS.filter((id) => id !== CAPITAL).slice(0, 6);
  const stages = (game: ConquestState) =>
    game.log.flatMap((entry) => (entry.kind === 'crisis' ? [entry.stage] : []));

  it('breaks out when many provinces stay close to revolt, after warning step by step', () => {
    const game = withUnrest(newGame(), burning, 90);
    expect(inCrisis(game)).toBe(true);
    expect(crisisStage(game)).toBeNull();
    const warned = pass(game, WAR_COUNTDOWN);
    expect(warned.warMode).toBe(false);
    expect(stages(warned)).toEqual(['protests', 'riots', 'siege']);
    expect(crisisStage(warned)).toBe('siege');
    expect(turnsUntilWar(warned)).toBe(1);
    const next = pass(warned, 1);
    expect(next.warMode).toBe(true);
    expect(next.crisisTurns).toBeUndefined();
    expect(next.log).toContainEqual({ turn: warned.turn, kind: 'war_outbreak' });
  });

  it('breaks out when the capital stays on the brink of a coup', () => {
    const game = withUnrest(newGame(), [CAPITAL], 95);
    expect(pass(game, WAR_COUNTDOWN).warMode).toBe(false);
    expect(pass(game, WAR_COUNTDOWN + 1).warMode).toBe(true);
  });

  it('steps back from the brink when the country calms down', () => {
    const tense = pass(withUnrest(newGame(), burning, 90), 3);
    expect(tense.crisisTurns).toBe(3);
    const calm = withUnrest(tense, [...CONQUEST_PROVINCE_IDS], 10);
    expect(pass(calm, 1).crisisTurns).toBe(2);
    expect(pass(calm, 3).crisisTurns).toBeUndefined();
    expect(stages(pass(calm, 3))).toEqual(stages(tense));
  });

  it('does not wait when the player chose to start at war', () => {
    const game = withUnrest(newGame({ warMode: true }), burning, 90);
    expect(game.warMode).toBe(true);
    expect(pass(game, 1).crisisTurns).toBeUndefined();
  });
});
