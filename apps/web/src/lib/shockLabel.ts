import { i18n } from './i18n.js';

export function shockLabel(name: string): string {
  const shortName = name.replace('shock.', 'shock.short.');
  if (i18n.exists(shortName)) return i18n.t(shortName);
  return (i18n.exists(name) ? i18n.t(name) : name.replace('shock.', '')).toUpperCase();
}
