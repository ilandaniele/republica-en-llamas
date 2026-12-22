import type { ProvinceId } from '@republica/game-engine';
import { formatNumber } from '../../../../lib/locale.js';

export const PROVINCE_LABELS: Record<ProvinceId, string> = {
  buenos_aires: 'Buenos Aires',
  cordoba: 'Córdoba',
  santa_fe: 'Santa Fe',
  mendoza: 'Mendoza',
  tucuman: 'Tucumán',
  neuquen: 'Neuquén',
};

export function formatPeople(value: number): string {
  return formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 });
}
