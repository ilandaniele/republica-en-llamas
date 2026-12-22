import { i18n } from './i18n.js';

export function currentLocale(): string {
  return i18n.language === 'en' ? 'en' : 'es-AR';
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(currentLocale(), { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return value.toLocaleString(currentLocale(), options);
}
