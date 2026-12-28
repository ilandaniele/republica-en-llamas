import type { Moment } from '../types.js';
import { ATOMIC_MOMENTS } from './atomic.js';
import { FIELD_MOMENTS } from './field.js';
import { INVENTION_MOMENTS } from './inventions.js';
import { OFFICE_MOMENTS } from './offices.js';
import { ORGANISATION_MOMENTS } from './organisation.js';
import { PRESS_MOMENTS } from './press.js';
import { SAFETY_MOMENTS } from './safety.js';
import { STREET_MOMENTS } from './streets.js';
import { TURF_MOMENTS } from './turf.js';
import { UNDERGROUND_MOMENTS } from './underground.js';
import { URGENT_MOMENTS } from './urgent.js';
import { WALLET_MOMENTS } from './wallet.js';
import { PRISON_MOMENTS } from './prison.js';

/** Cards nobody goes looking for: they come up at the start of a turn because of how things are. */
export const MOMENTS: readonly Moment[] = [
  ...OFFICE_MOMENTS,
  ...STREET_MOMENTS,
  ...SAFETY_MOMENTS,
  ...INVENTION_MOMENTS,
  ...FIELD_MOMENTS,
  ...UNDERGROUND_MOMENTS,
  ...ORGANISATION_MOMENTS,
  ...PRESS_MOMENTS,
  ...ATOMIC_MOMENTS,
  ...WALLET_MOMENTS,
  ...TURF_MOMENTS,
  ...URGENT_MOMENTS,
  ...PRISON_MOMENTS,
];
