export type Health = 'whole' | 'hurt' | 'dying';

/** How a unit is doing, in three steps that have a colour and a word. */
export function healthOf(strength: number): Health {
  if (strength > 7) return 'whole';
  return strength > 3 ? 'hurt' : 'dying';
}
