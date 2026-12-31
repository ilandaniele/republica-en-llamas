import { describe, expect, it } from 'vitest';
import {
  CITIES,
  CONQUEST_PROVINCE_IDS,
  createConquestGame,
  governorOf,
  mayorOf,
} from '../../conquest/index.js';
import type { ConquestState } from '../../conquest/index.js';

const HOME = '14';
const start = (seed = 7): ConquestState =>
  createConquestGame(seed, { playerName: 'Ana', home: HOME, world: true });
const inOffice = (state: ConquestState, office: 'intendente' | 'gobernador'): ConquestState => ({
  ...state,
  player: { ...state.player, office, party: 'ucr' },
});
const homeCity = CITIES.find(({ id }) => id === HOME)!;

describe('who governs', () => {
  it('names a governor of the party in power in every province', () => {
    const state = start();
    for (const id of CONQUEST_PROVINCE_IDS) {
      const governor = governorOf(state, id);
      expect(governor.party).toBe(state.provinces[id]!.governor);
      expect(governor.name).toMatch(/\S+ \S+/);
    }
  });

  it('keeps the same people while nothing changes, and not the same ones in every game', () => {
    const names = (state: ConquestState) => CITIES.map((city) => mayorOf(state, city)?.name);
    expect(names({ ...start(), turn: 3 })).toEqual(names(start()));
    expect(names(start(8))).not.toEqual(names(start()));
  });

  it('brings in somebody else when a province changes hands', () => {
    const state = start();
    const before = governorOf(state, HOME);
    const party = before.party === 'pro' ? 'pj' : 'pro';
    const province = { ...state.provinces[HOME]!, governor: party } as const;
    const after = governorOf({ ...state, provinces: { ...state.provinces, [HOME]: province } }, HOME);
    expect(after.party).toBe(party);
    expect(after.name).not.toBe(before.name);
  });

  it('gives cities a mayor, except the capital of the country', () => {
    const mayors = CITIES.map((city) => ({ city, mayor: mayorOf(start(), city) }));
    expect(mayors.filter(({ mayor }) => !mayor).map(({ city }) => city.name)).toEqual(['Buenos Aires']);
    const isLoyal = ({ city, mayor }: (typeof mayors)[number]) =>
      mayor?.party === start().provinces[city.province]!.governor;
    expect(mayors.some(isLoyal) && !mayors.every(isLoyal)).toBe(true);
  });

  it('puts the player in the seat they hold, and nowhere else', () => {
    const mayor = inOffice(start(), 'intendente');
    expect(mayorOf(mayor, homeCity)).toMatchObject({ name: 'Ana', party: 'ucr', isYou: true });
    expect(governorOf(mayor, HOME).isYou).toBe(false);
    const governor = inOffice(start(), 'gobernador');
    expect(governorOf(governor, HOME)).toMatchObject({ name: 'Ana', isYou: true });
    expect(governorOf(governor, '50').isYou).toBe(false);
  });
});
