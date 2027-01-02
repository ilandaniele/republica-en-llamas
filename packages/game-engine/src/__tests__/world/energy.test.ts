import { describe, expect, it } from 'vitest';
import {
  PLACES,
  applyConquestAction,
  applyWorldAction,
  conquestActionError,
  createConquestGame,
  effortOf,
  endConquestTurn,
  energyOf,
  hasGuards,
  parseConquestSave,
  worldActionError,
} from '../../conquest/index.js';
import type { ConquestState } from '../../conquest/index.js';
import { applyEffect } from '../../conquest/effects.js';
import { answered, civilianGame, presidentGame, rich, withWorldPart } from './helpers.js';

const REST = { type: 'act', act: 'rest' } as const;
const FUNDRAISE = { type: 'fundraise' } as const;
const HIRE = { type: 'hire_security' } as const;
const tired = (energy: number, state = answered(civilianGame())) => withWorldPart(state, { energy });
const reloaded = (state: ConquestState) => parseConquestSave(JSON.parse(JSON.stringify(state)))?.game;
const dockerAtPort = (state: ConquestState): ConquestState => ({
  ...withWorldPart(state, { hero: { cell: PLACES.find(({ kind }) => kind === 'port')!.cell, moves: 3 } }),
  player: { ...state.player, path: 'worker' },
});

describe('energy', () => {
  it('starts full, and a save from before it existed is rested', () => {
    const game = answered(civilianGame());
    expect(energyOf(game)).toBe(100);
    expect(game.world!.energy).toBeUndefined();
    expect(energyOf(reloaded(game)!)).toBe(100);
  });

  it('is spent by work and not by the safety of the player', () => {
    const game = answered(civilianGame());
    const after = applyConquestAction(game, FUNDRAISE);
    expect(energyOf(after)).toBe(100 - effortOf(game, FUNDRAISE));
    expect(after.player.security).toBe(game.player.security);
  });

  it('pays for the sacks at the port', () => {
    const game = dockerAtPort(answered(civilianGame()));
    const loaded = applyWorldAction(game, { type: 'act', act: 'load_ships' });
    expect(energyOf(loaded)).toBe(80);
    expect(loaded.player.security).toBe(game.player.security);
    expect(worldActionError(dockerAtPort(tired(10)), { type: 'act', act: 'load_ships' })).toBe(
      'needs_energy',
    );
  });

  it('stops whoever is worn out until they rest', () => {
    const game = tired(3);
    expect(conquestActionError(game, FUNDRAISE)).toBe('needs_energy');
    const rested = applyWorldAction(game, REST);
    expect(energyOf(rested)).toBe(38);
    expect(rested.actionPoints).toBe(game.actionPoints - 1);
    expect(conquestActionError(rested, FUNDRAISE)).toBeNull();
  });

  it('offers no rest to somebody fresh, and lets a tired one rest behind bars', () => {
    expect(worldActionError(tired(95), REST)).toBe('rested');
    const inside = withWorldPart(tired(20), { jail: { turns: 4, respect: 0 } as never });
    expect(worldActionError(inside, REST)).toBeNull();
  });

  it('comes back at night, more to whoever kept actions', () => {
    const spent = { ...tired(20), actionPoints: 0 };
    const idle = { ...tired(20), actionPoints: 3 };
    const night = energyOf(endConquestTurn(spent));
    expect(night).toBeGreaterThan(20);
    expect(energyOf(endConquestTurn(idle))).toBeGreaterThan(night);
  });

  it('never leaves its limits', () => {
    expect(energyOf(applyEffect(tired(5), '14', { energy: -20 }))).toBe(0);
    expect(energyOf(applyEffect(tired(90), '14', { energy: 30 }))).toBe(100);
  });

  it('is refused in a save when it is out of range', () => {
    expect(energyOf(reloaded(tired(40))!)).toBe(40);
    expect(reloaded(tired(140))).toBeUndefined();
  });

  it('does not exist outside the living world', () => {
    const classic = createConquestGame(3, { playerName: 'Vera', home: '14' });
    expect(effortOf(classic, FUNDRAISE)).toBe(0);
    expect(applyEffect(classic, '14', { energy: -20 }).world).toBeUndefined();
  });
});

describe('guards', () => {
  it('are something a civilian has only after paying for them', () => {
    const game = rich(answered(civilianGame()));
    expect(hasGuards(game)).toBe(false);
    const guarded = applyConquestAction(game, HIRE);
    expect(hasGuards(guarded)).toBe(true);
    expect(guarded.player.security).toBeGreaterThan(game.player.security);
    expect(hasGuards(reloaded(guarded)!)).toBe(true);
  });

  it('come with the presidency', () => {
    expect(hasGuards(presidentGame())).toBe(true);
  });
});
