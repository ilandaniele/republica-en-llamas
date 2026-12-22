import { es } from '@republica/game-engine';

type TranslationParams = Record<string, string | number>;

export function translate(key: string, params: TranslationParams = {}): string {
  const text = es[key] ?? key;
  return text.replace(/\{\{(\w+)\}\}/g, (placeholder, name: string) => String(params[name] ?? placeholder));
}
