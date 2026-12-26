import { isRecord } from '../../../runValidation.js';
import { isProvinceId } from '../../multiplayer/schema.js';
import { isCount } from '../../saveChecks.js';
import { CITIES, isCell } from '../grid.js';
import { isNation } from '../nations.js';
import { MAX_BRINK } from './brink.js';
import { MAX_WARHEADS } from './orders.js';

type Check = (value: unknown) => boolean;

const isShare: Check = (value) =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
const isFlag: Check = (value) => typeof value === 'boolean';
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const isSetOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check) && new Set(value).size === value.length;
const isCity: Check = (value) => CITIES.some(({ cell }) => cell === value);

const isStandoff: Check = (value) =>
  isRecord(value) &&
  isNation(value.nation) &&
  isNation(value.rival) &&
  isCount(value.since) &&
  isCount(value.rung) &&
  (value.rung as number) >= 1 &&
  (value.rung as number) <= MAX_BRINK;

const isMissile: Check = (value) => isRecord(value) && isNation(value.nation) && isCity(value.cell);

const isFallout: Check = (value) =>
  isRecord(value) && Object.entries(value).every(([id, level]) => isProvinceId(id) && isShare(level));

const CHECKS: Record<string, Check> = {
  alarm: isShare,
  treaty: isFlag,
  progress: orNull(isShare),
  suspicion: isShare,
  tested: isFlag,
  warheads: (value) => isCount(value) && (value as number) <= MAX_WARHEADS,
  used: isCount,
  newcomers: isSetOf(isNation),
  standoff: orNull(isStandoff),
  incoming: orNull(isMissile),
  ruins: isSetOf(isCity),
  lost: isSetOf(isNation),
  bombs: isCount,
  soot: isShare,
  dead: isCount,
  fallout: isFallout,
  dose: isShare,
  refuge: orNull(isCell),
  isBelow: isFlag,
  isExposed: (value) => value === undefined || isFlag(value),
};

/** Whether the nuclear side of an untrusted save is safe to play on. */
export const isAtom: Check = (value) =>
  isRecord(value) && Object.entries(CHECKS).every(([key, check]) => check(value[key]));
