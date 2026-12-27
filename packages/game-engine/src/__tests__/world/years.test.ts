import { describe, expect, it } from 'vitest';
import {
  CONQUEST_CARDS,
  INVENTED,
  TECHNOLOGIES,
  createConquestGame,
  isInvented,
  isTradeOfTheTime,
  openParties,
  openTechnologies,
} from '../../index.js';
import type { ConquestState, ScenarioId } from '../../index.js';
import { changeTradeError } from '../../conquest/life.js';
import { nationsNow } from '../../conquest/world/nations.js';

const game = (scenarioId?: ScenarioId): ConquestState =>
  createConquestGame(3, { playerName: 'Ana', home: '14', world: true, ...(scenarioId && { scenarioId }) });
const names = (state: ConquestState) => nationsNow(state).map(({ id }) => id);

describe('an old era has nothing from its future', () => {
  it('leaves out the countries that did not exist yet', () => {
    expect(names(game('yrigoyen_1930'))).not.toContain('il');
    expect(names(game('yrigoyen_1930'))).not.toContain('pk');
    expect(names(game('malvinas_1982'))).toContain('il');
    expect(names(game('malvinas_1982'))).not.toContain('ua');
    expect(names(game())).toContain('ua');
  });

  it('researches nothing before it was invented', () => {
    const old = game('yrigoyen_1930');
    for (const { id } of openTechnologies(old)) expect(INVENTED[id] ?? 0, id).toBeLessThanOrEqual(1930);
    for (const { id } of TECHNOLOGIES) expect(isInvented(game(), id), id).toBe(true);
  });

  it('always leaves something to research at the start', () => {
    for (const era of ['yrigoyen_1930', 'peron_1946', 'frondizi_1958', 'peron_1973'] as const)
      expect(openTechnologies(game(era)).length, era).toBeGreaterThan(0);
  });

  it('has no influencers nor viral clips', () => {
    const [old, today] = [game('peron_1973'), game()];
    expect(isTradeOfTheTime(old, 'influencer')).toBe(false);
    expect(changeTradeError(old, 'influencer')).toBe('bad_path');
    expect(isTradeOfTheTime(today, 'influencer')).toBe(true);
    const clip = CONQUEST_CARDS.find(({ id }) => id === 'viral_clip')!;
    expect(clip.weight(old)).toBe(0);
  });

  it('only lets the player join a party of the time', () => {
    expect(openParties(game('yrigoyen_1930'))).not.toContain('pro');
    expect(openParties(game())).toContain('pro');
  });
});
