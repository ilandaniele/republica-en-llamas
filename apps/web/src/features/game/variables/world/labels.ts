import type { Bloc, CountryId, PandemicPolicy, ProvinceId } from '@republica/game-engine';

export const POLICY_LABELS: Record<PandemicPolicy, string> = {
  lockdown: 'Cuarentena estricta',
  targeted: 'Cuidados focalizados',
  open: 'Todo abierto',
  chaos: 'Quilombo sanitario',
};

export const COUNTRY_LABELS: Record<CountryId, string> = {
  usa: 'EE.UU.',
  eu: 'Unión Europea',
  uk: 'Reino Unido',
  china: 'China',
  russia: 'Rusia',
  brazil: 'Brasil',
  chile: 'Chile',
  uruguay: 'Uruguay',
  paraguay: 'Paraguay',
  bolivia: 'Bolivia',
  venezuela: 'Venezuela',
  cuba: 'Cuba',
  iran: 'Irán',
};

export const BLOC_LABELS: Record<Bloc, string> = {
  west: 'Occidente',
  neighbors: 'Vecinos',
  east: 'Eje oriental',
};

export const PROVINCE_LABELS: Record<ProvinceId, string> = {
  buenos_aires: 'Buenos Aires',
  cordoba: 'Córdoba',
  santa_fe: 'Santa Fe',
  mendoza: 'Mendoza',
  tucuman: 'Tucumán',
  neuquen: 'Neuquén',
};

const compact = new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 });

export function formatPeople(value: number): string {
  return compact.format(value);
}
