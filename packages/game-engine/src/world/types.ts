export type PandemicPolicy = 'lockdown' | 'targeted' | 'open' | 'chaos';

export type CountryId =
  | 'usa'
  | 'eu'
  | 'uk'
  | 'china'
  | 'russia'
  | 'brazil'
  | 'chile'
  | 'uruguay'
  | 'paraguay'
  | 'bolivia'
  | 'venezuela'
  | 'cuba'
  | 'iran';

export type Bloc = 'west' | 'neighbors' | 'east';

export type ProvinceId = 'buenos_aires' | 'cordoba' | 'santa_fe' | 'mendoza' | 'tucuman' | 'neuquen';

export type WarFront = 'malvinas' | 'foreign';

export type WarAction = 'start_malvinas' | 'start_foreign' | 'withdraw';

export interface PandemicState {
  policy: PandemicPolicy;
  infected: number;
  recovered: number;
  /** 0-100: social exhaustion from restrictions. */
  fatigue: number;
  /** 0-1 share of the population vaccinated. */
  vaccinated: number;
  vaccineSource: CountryId | null;
  turnsActive: number;
  hospitalsOverloaded: boolean;
}

export interface WarState {
  front: WarFront;
  /** Thousands of soldiers deployed. */
  troops: number;
  /** Thousands of enemy soldiers, scaled the same way. */
  enemyStrength: number;
  /** -100 (defeat) to +100 (victory). */
  progress: number;
  soldiersDead: number;
  soldiersInjured: number;
  turnsActive: number;
}

export interface Casualties {
  pandemicDead: number;
  crimeDead: number;
  warDead: number;
  injured: number;
}

export interface WorldState {
  /** 0-100. */
  crime: number;
  casualties: Casualties;
  pandemic: PandemicState | null;
  pandemicEnded: boolean;
  war: WarState | null;
  /** Last finished war outcome, for UI and cards. */
  warOutcome: 'victory' | 'defeat' | 'withdrawal' | null;
  /** -100 to +100 per country. */
  relations: Record<CountryId, number>;
  tradeDeals: CountryId[];
  /** 0-100 unrest per province. */
  provinces: Record<ProvinceId, number>;
}

export type WorldCondition =
  | 'pandemic'
  | 'noPandemic'
  | 'war'
  | 'noWar'
  | 'highCrime'
  | `unrest:${ProvinceId}`
  | `deal:${CountryId}`
  | `noDeal:${CountryId}`
  | `ally:${CountryId}`
  | `hostile:${CountryId}`;

export interface WorldEffect {
  startPandemic?: boolean;
  pandemicPolicy?: PandemicPolicy;
  vaccineDeal?: CountryId;
  crimeDelta?: number;
  injuredDelta?: number;
  warAction?: WarAction;
  troopsDelta?: number;
  warProgressDelta?: number;
  relationDeltas?: Partial<Record<CountryId, number>>;
  tradeDeal?: CountryId;
  provinceUnrestDelta?: Partial<Record<ProvinceId, number>>;
}
