export function getMeterLevel(value: number, max: number, inverse: boolean) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const isCritical = inverse ? pct > 85 : pct < 15;
  const isWarning = inverse ? pct > 70 : pct < 30;
  const isDanger = inverse ? pct > 75 : pct < 25;
  const barFillClass = isCritical ? 'bar-critical' : isWarning ? 'bar-warning' : 'bar-good';
  return { pct, isCritical, isDanger, barFillClass };
}
