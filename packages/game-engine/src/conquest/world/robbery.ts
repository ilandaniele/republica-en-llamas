import { robberyChance } from '../crime.js';
import { stepRng } from '../support.js';
import { shiftCareer } from '../paths.js';
import type { CareerDelta } from '../trades.js';
import type { ConquestState } from '../types.js';
import { isHeroAbroad } from './abroad/state.js';
import type { WorldOption } from './cards/types.js';
import { nearestProvince } from './grid.js';
import { roll } from './hero.js';
import { dealWorldCard, logWorld, updateWorld } from './state.js';

export const ROBBERY_CARD = 'robbery';
/** Turns before the player can be robbed again. */
const ROBBERY_REST = 6;
/** A game has time to begin before a corner can end it. */
const FIRST_ROBBERY_TURN = 5;
/** Share of the shots that kill; a guarded player is likelier to live. */
const DEADLY = { alone: 0.55, guarded: 0.3 } as const;
const GUARDED = 60;
const WOUND: CareerDelta = { funds: -14, security: -12 };
const LOOT = 0.4;
const MIN_LOOT = 6;

const change = (state: ConquestState, delta: CareerDelta): ConquestState => ({
  ...state,
  player: shiftCareer(state.player, delta),
});

const tell = (state: ConquestState, news: 'robbed' | 'escaped_thieves' | 'wounded' | 'murdered') =>
  logWorld(state, news, { province: nearestProvince(state.world!.hero.cell) });

/** The end of the road: whoever dies in the street loses the game, with whatever was on the table. */
const murder = (state: ConquestState): ConquestState =>
  updateWorld(
    tell(
      { ...state, player: { ...state.player, status: 'dead' }, pendingEvent: null, isOver: true },
      'murdered',
    ),
    { cards: [] },
  );

function shoot(state: ConquestState): ConquestState {
  const [luck, rolled] = roll(state);
  const deadly = rolled.player.security >= GUARDED ? DEADLY.guarded : DEADLY.alone;
  return luck < deadly ? murder(rolled) : tell(change(rolled, WOUND), 'wounded');
}

export const lootOf = ({ player }: ConquestState): number =>
  Math.min(player.funds, Math.max(MIN_LOOT, Math.round(player.funds * LOOT)));

const loseMoney = (state: ConquestState): ConquestState =>
  tell(change(state, { funds: -lootOf(state) }), 'robbed');

const getAway =
  (delta: CareerDelta) =>
  (state: ConquestState): ConquestState =>
    tell(change(state, delta), 'escaped_thieves');

/** An answer that may end in a shot. */
const risky = (
  id: string,
  chance: number,
  goesWell: (state: ConquestState) => ConquestState,
): WorldOption => ({
  id,
  chance,
  apply: (state) => {
    const [luck, rolled] = roll(state);
    return luck < chance ? goesWell(rolled) : shoot(rolled);
  },
});

export const ROBBERY_OPTIONS: readonly WorldOption[] = [
  risky('hand_it_over', 0.94, loseMoney),
  risky('run', 0.75, getAway({ security: -3 })),
  risky('fight_back', 0.5, getAway({ renown: 7 })),
];

/** The more dangerous the place, the likelier somebody is waiting around the corner. */
export function dealRobbery(state: ConquestState): ConquestState {
  if (state.turn < FIRST_ROBBERY_TURN || isHeroAbroad(state)) return state;
  const [rng, rolled] = stepRng(state);
  const { dealt, hero } = rolled.world!;
  const isRecent = rolled.turn - (dealt[ROBBERY_CARD] ?? -ROBBERY_REST) < ROBBERY_REST;
  if (isRecent || rng() >= robberyChance(rolled)) return rolled;
  return dealWorldCard(rolled, { id: ROBBERY_CARD, cell: hero.cell });
}
